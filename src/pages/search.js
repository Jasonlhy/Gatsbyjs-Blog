import React, { useEffect, useMemo, useRef, useState } from "react"
import { graphql, Link } from "gatsby"

import Layout from "../components/layout"
import SEO from "../components/seo"
import {
  searchPosts,
  splitHighlightSegments,
  tokenizeQuery,
} from "../utils/blogSearch"
import * as styles from "./search.module.css"

const HighlightText = ({ text, query }) => {
  const segments = splitHighlightSegments(text, query)
  return (
    <>
      {segments.map((seg, idx) =>
        seg.match ? (
          <mark key={idx} className={styles.mark}>
            {seg.text}
          </mark>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </>
  )
}

function stripMarkdown(raw = "") {
  return String(raw)
    .replace(/\{%[\s\S]*?%\}/g, " ")
    .replace(/```[\w-]*\n?/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

const SearchPage = ({ data, location }) => {
  const inputRef = useRef(null)
  const [query, setQuery] = useState("")

  // Sync initial ?q= query parameter cleanly after mount
  useEffect(() => {
    const searchStr = location?.search || (typeof window !== "undefined" ? window.location.search : "")
    const params = new URLSearchParams(searchStr)
    const initialQ = params.get("q") || ""
    setQuery(initialQ)
  }, [location?.search])

  const allPosts = useMemo(() => {
    const edges = data?.allMarkdownRemark?.edges ?? []
    return edges.map(({ node }) => ({
      slug: node.fields.slug,
      title: node.frontmatter.title || "",
      date: node.frontmatter.date || "",
      tags: Array.isArray(node.frontmatter.tags) ? node.frontmatter.tags : [],
      excerpt: node.excerpt || "",
      content: stripMarkdown(node.rawMarkdownBody),
    }))
  }, [data])

  const topTags = useMemo(() => {
    const counts = new Map()
    allPosts.forEach(p => {
      p.tags.forEach(tag => {
        counts.set(tag, (counts.get(tag) || 0) + 1)
      })
    })
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 10)
      .map(([tag]) => tag)
  }, [allPosts])

  const trimmedQuery = query.trim()
  const results = useMemo(
    () => (trimmedQuery ? searchPosts(allPosts, trimmedQuery) : []),
    [allPosts, trimmedQuery]
  )

  const syncUrl = value => {
    if (typeof window === "undefined") return
    const nextUrl = value.trim()
      ? `/search/?q=${encodeURIComponent(value.trim())}`
      : "/search/"
    window.history.replaceState(null, "", nextUrl)
  }

  const handleChange = event => {
    const next = event.target.value
    setQuery(next)
    syncUrl(next)
  }

  const handleSubmit = event => {
    event.preventDefault()
    syncUrl(query)
  }

  const handleKeyDown = event => {
    if (event.key === "Enter") {
      if (event.nativeEvent.isComposing || event.keyCode === 229) {
        event.preventDefault()
      }
    }
  }

  const hasTerms = tokenizeQuery(query).length > 0

  return (
    <Layout highlightTab="search">
      <SEO title="搜尋文章" keywords={[`search`, `blog`, `programming`, `life`]} />

      <h1 className="page-title">搜尋文章</h1>

      <section className={styles.searchCard} aria-label="站內文章搜尋">
        <form className={styles.form} role="search" onSubmit={handleSubmit}>
          <label htmlFor="page-search-input" className="sr-only">
            輸入關鍵字搜尋文章
          </label>
          <div className={styles.inputRow}>
            <input
              ref={inputRef}
              id="page-search-input"
              type="search"
              className={styles.input}
              value={query}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="搜尋文章標題、標籤或內文關鍵字（支援中英文）…"
              autoComplete="off"
              spellCheck={false}
            />
            {query && (
              <button
                type="button"
                className={styles.clearBtn}
                onClick={() => {
                  setQuery("")
                  syncUrl("")
                  inputRef.current?.focus()
                }}
              >
                清除
              </button>
            )}
            <button type="submit" className={styles.submitBtn}>
              搜尋
            </button>
          </div>
        </form>

        <div className={styles.quickTagsRow}>
          <span className={styles.quickLabel}>熱門標籤：</span>
          {topTags.map(tag => (
            <button
              key={tag}
              type="button"
              className={styles.quickTagBtn}
              onClick={() => {
                setQuery(tag)
                syncUrl(tag)
                inputRef.current?.focus()
              }}
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      <div className={styles.summaryBar} aria-live="polite">
        {hasTerms ? (
          <span>
            關鍵字「<strong>{trimmedQuery}</strong>」共找到{" "}
            <strong>{results.length}</strong> 篇文章
          </span>
        ) : (
          <span>
            共收錄 <strong>{allPosts.length}</strong> 篇文章 — 輸入關鍵字或點擊上方標籤即可即時篩選
          </span>
        )}
      </div>

      {hasTerms && results.length === 0 ? (
        <div className={styles.emptyCard}>
          <p>找不到符合「<strong>{trimmedQuery}</strong>」的文章。</p>
          <p className={styles.emptyHint}>建議試試較短的關鍵字、英文術語，或點擊上方熱門標籤。</p>
        </div>
      ) : (
        <ul className={styles.list}>
          {(hasTerms
            ? results.map(r => ({
                post: r.post,
                snippet: r.snippet,
              }))
            : allPosts.map(post => ({
                post,
                snippet: post.excerpt,
              }))
          ).map(({ post, snippet }) => (
            <li key={post.slug} className={styles.card}>
              <Link to={post.slug} className={styles.cardLink}>
                <div className={styles.cardHeader}>
                  <h2 className={styles.cardTitle}>
                    <HighlightText text={post.title} query={trimmedQuery} />
                  </h2>
                  <time className={styles.cardDate}>{post.date}</time>
                </div>
                {snippet && (
                  <p className={styles.cardSnippet}>
                    <HighlightText text={snippet} query={trimmedQuery} />
                  </p>
                )}
                {post.tags.length > 0 && (
                  <div className={styles.cardTags}>
                    {post.tags.map(tag => (
                      <span key={tag} className={styles.cardTag}>
                        #<HighlightText text={tag} query={trimmedQuery} />
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Layout>
  )
}

export const pageQuery = graphql`
  query SearchPageQuery {
    allMarkdownRemark(
      sort: { frontmatter: { date: DESC } }
      limit: 2000
    ) {
      edges {
        node {
          fields {
            slug
          }
          excerpt(pruneLength: 170)
          rawMarkdownBody
          frontmatter {
            title
            date(formatString: "YYYY-MM-DD")
            tags
          }
        }
      }
    }
  }
`

export default SearchPage
