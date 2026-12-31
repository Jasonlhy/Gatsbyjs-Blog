export interface SearchPostItem {
  slug: string
  title: string
  date: string
  tags: string[]
  excerpt: string
  content: string
}

export interface SearchResultItem {
  post: SearchPostItem
  score: number
  snippet: string
  matchedTags: string[]
}

export interface HighlightSegment {
  text: string
  match: boolean
}

let cachedIndexPromise: Promise<SearchPostItem[]> | null = null

/**
 * Lazily fetch and memoize the build-time generated /search-index.json.
 */
export function loadSearchIndex(): Promise<SearchPostItem[]> {
  if (typeof window === "undefined") {
    return Promise.resolve([])
  }
  if (!cachedIndexPromise) {
    cachedIndexPromise = fetch("/search-index.json")
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`)
        }
        return res.json()
      })
      .then((data: unknown) => (Array.isArray(data) ? data : []))
      .catch(err => {
        cachedIndexPromise = null
        throw err
      })
  }
  return cachedIndexPromise
}

/**
 * Normalize raw query string into lowercase non-empty search terms.
 */
export function tokenizeQuery(rawQuery: string): string[] {
  return String(rawQuery || "")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/**
 * Build a readable snippet centered around the first matching term in content.
 */
function buildSnippet(post: SearchPostItem, terms: string[]): string {
  const source = post.content || post.excerpt || ""
  if (!source) return ""
  if (terms.length === 0) return post.excerpt || source.slice(0, 150)

  const lower = source.toLowerCase()
  let firstIdx = -1
  for (const term of terms) {
    const idx = lower.indexOf(term)
    if (idx !== -1 && (firstIdx === -1 || idx < firstIdx)) {
      firstIdx = idx
    }
  }

  if (firstIdx === -1) {
    return post.excerpt || source.slice(0, 150)
  }

  const radiusBefore = 42
  const maxLen = 155
  const start = Math.max(0, firstIdx - radiusBefore)
  const end = Math.min(source.length, start + maxLen)
  const prefix = start > 0 ? "…" : ""
  const suffix = end < source.length ? "…" : ""
  return `${prefix}${source.slice(start, end).trim()}${suffix}`
}

/**
 * Score and filter posts using AND-matching across all query terms.
 * Works cleanly with both English words and Chinese/Cantonese keywords.
 */
export function searchPosts(
  posts: SearchPostItem[],
  rawQuery: string
): SearchResultItem[] {
  const terms = tokenizeQuery(rawQuery)
  if (terms.length === 0) {
    return []
  }

  const fullPhrase = terms.join(" ")
  const results: SearchResultItem[] = []

  for (const post of posts) {
    const titleLower = (post.title || "").toLowerCase()
    const dateLower = (post.date || "").toLowerCase()
    const tags = Array.isArray(post.tags) ? post.tags : []
    const tagsLower = tags.map(t => t.toLowerCase())
    const contentLower = (post.content || post.excerpt || "").toLowerCase()

    let score = 0
    let matchedAll = true
    const matchedTagSet = new Set<string>()

    if (fullPhrase.length > 1 && titleLower.includes(fullPhrase)) {
      score += 120
    }

    for (const term of terms) {
      let termMatched = false

      if (titleLower.includes(term)) {
        termMatched = true
        score += 40
        if (titleLower.startsWith(term)) {
          score += 15
        }
      }

      tagsLower.forEach((tagL, i) => {
        if (tagL.includes(term)) {
          termMatched = true
          matchedTagSet.add(tags[i])
          score += tagL === term ? 45 : 28
        }
      })

      if (dateLower.includes(term)) {
        termMatched = true
        score += 15
      }

      const contentIdx = contentLower.indexOf(term)
      if (contentIdx !== -1) {
        termMatched = true
        score += 10
        // Count up to 5 occurrences for light frequency boost
        let count = 1
        let pos = contentIdx + term.length
        while (count < 5) {
          const next = contentLower.indexOf(term, pos)
          if (next === -1) break
          count += 1
          pos = next + term.length
        }
        score += count * 2
      }

      if (!termMatched) {
        matchedAll = false
        break
      }
    }

    if (matchedAll) {
      results.push({
        post,
        score,
        snippet: buildSnippet(post, terms),
        matchedTags: Array.from(matchedTagSet),
      })
    }
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return (b.post.date || "").localeCompare(a.post.date || "")
  })

  return results
}

/**
 * Safely split text into highlighted and plain segments for React rendering.
 */
export function splitHighlightSegments(
  text: string,
  rawQuery: string
): HighlightSegment[] {
  if (!text) return []
  const terms = Array.from(new Set(tokenizeQuery(rawQuery))).sort(
    (a, b) => b.length - a.length
  )
  if (terms.length === 0) {
    return [{ text, match: false }]
  }

  const pattern = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi")
  const parts = text.split(pattern).filter(Boolean)
  const termSet = new Set(terms)

  return parts.map(part => ({
    text: part,
    match: termSet.has(part.toLowerCase()),
  }))
}
