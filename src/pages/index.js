import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { graphql, Link } from "gatsby"

import Layout from "../components/layout"
import SEO from "../components/seo"
import BlogListLink from "../components/blogListLink"
import * as styles from "./index.module.css"

const ITUNES_FEEDS = {
  hk: "https://itunes.apple.com/hk/rss/topsongs/limit=50/genre=51/json",
  us: "https://itunes.apple.com/us/rss/topsongs/limit=50/genre=51/json",
}

function parseItunesEntries(data, region) {
  const raw = data?.feed?.entry
  if (!Array.isArray(raw)) {
    return []
  }

  return raw.map((entry, idx) => {
    const images = Array.isArray(entry["im:image"]) ? entry["im:image"] : []
    const fallbackArt = images[images.length - 1]?.label || ""
    const highResArt = fallbackArt.replace(/\/\d+x\d+bb\.(png|jpg)$/i, "/400x400bb.jpg")

    const links = Array.isArray(entry.link)
      ? entry.link
      : entry.link
      ? [entry.link]
      : []
    const altLink =
      links.find(l => l?.attributes?.rel === "alternate")?.attributes?.href || ""
    const previewUrl =
      links.find(l => l?.attributes?.rel === "enclosure")?.attributes?.href || ""

    const releaseIso = entry["im:releaseDate"]?.label || ""
    const releaseDate = releaseIso ? releaseIso.slice(0, 10) : ""

    return {
      id: entry.id?.attributes?.["im:id"] || `${region}-${idx}`,
      title: entry["im:name"]?.label || "Untitled",
      artist: entry["im:artist"]?.label || "Unknown Artist",
      releaseIso,
      releaseDate,
      artwork: highResArt || fallbackArt,
      fallbackArt,
      previewUrl,
      appleUrl: altLink,
      rank: idx + 1,
      region,
    }
  })
}

function mergeNewestTracks(hkTracks, usTracks) {
  const seen = new Set()
  const merged = []

  for (const track of [...hkTracks, ...usTracks]) {
    const key = `${track.title.toLowerCase().trim()}::${track.artist
      .toLowerCase()
      .trim()}`
    if (seen.has(key)) {
      continue
    }
    seen.add(key)
    merged.push(track)
  }

  return merged
    .sort((a, b) => (b.releaseIso || "").localeCompare(a.releaseIso || ""))
    .slice(0, 12)
}

const PlayIcon = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M4 2.5v11l9.5-5.5L4 2.5z" />
  </svg>
)

const PauseIcon = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <rect x="3.5" y="2.5" width="3.5" height="11" rx="1" />
    <rect x="9" y="2.5" width="3.5" height="11" rx="1" />
  </svg>
)

const IndexPage = function ({ data }) {
  const [mode, setMode] = useState("newest") // newest | hk | us
  const [hkTracks, setHkTracks] = useState([])
  const [usTracks, setUsTracks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [playingId, setPlayingId] = useState(null)

  const audioRef = useRef(null)

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    setPlayingId(null)
  }, [])

  const fetchKpopTracks = useCallback(async signal => {
    setLoading(true)
    setError("")
    try {
      const [hkRes, usRes] = await Promise.allSettled([
        fetch(ITUNES_FEEDS.hk, { signal }).then(r => {
          if (!r.ok) throw new Error(`HK feed HTTP ${r.status}`)
          return r.json()
        }),
        fetch(ITUNES_FEEDS.us, { signal }).then(r => {
          if (!r.ok) throw new Error(`US feed HTTP ${r.status}`)
          return r.json()
        }),
      ])

      const hk =
        hkRes.status === "fulfilled" ? parseItunesEntries(hkRes.value, "hk") : []
      const us =
        usRes.status === "fulfilled" ? parseItunesEntries(usRes.value, "us") : []

      if (hk.length === 0 && us.length === 0) {
        throw new Error("暫時無法載入 K-Pop 榜單資料，請稍後再試。")
      }

      setHkTracks(hk)
      setUsTracks(us)
    } catch (err) {
      if (err?.name !== "AbortError") {
        setError(err?.message || "載入 K-Pop 歌曲失敗，請重試。")
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchKpopTracks(controller.signal)
    return () => {
      controller.abort()
      stopAudio()
    }
  }, [fetchKpopTracks, stopAudio])

  const displayedTracks = useMemo(() => {
    if (mode === "hk") return hkTracks.slice(0, 12)
    if (mode === "us") return usTracks.slice(0, 12)
    return mergeNewestTracks(hkTracks, usTracks)
  }, [mode, hkTracks, usTracks])

  const handleTogglePreview = track => {
    if (!track.previewUrl) return

    if (playingId === track.id) {
      stopAudio()
      return
    }

    if (!audioRef.current) {
      audioRef.current = new Audio()
      audioRef.current.addEventListener("ended", () => setPlayingId(null))
      audioRef.current.addEventListener("error", () => setPlayingId(null))
    }

    audioRef.current.pause()
    audioRef.current.src = track.previewUrl
    audioRef.current
      .play()
      .then(() => setPlayingId(track.id))
      .catch(() => setPlayingId(null))
  }

  const latestPosts = data?.allMarkdownRemark?.edges || []

  return (
    <Layout>
      <SEO title="Life For J" keywords={[`gatsby`, `kpop`, `blog`, `programming`]} />

      <section className={styles.hero}>
        <span className={styles.heroMenacing} aria-hidden="true">
          ゴゴゴ
        </span>
        <div className={styles.heroContent}>
          <p className={styles.heroKicker}>★ STARDUST LOGBOOK</p>
          <h1 className={styles.heroTitle}>Life 4 J</h1>
          <p className={styles.heroSubtitle}>
            程式筆記、技術探索與每日 K-Pop 新歌速遞。
          </p>
        </div>
        <BlogListLink pagenumber={1} className={styles.heroCta}>
          瀏覽全部文章 <span aria-hidden="true">→</span>
        </BlogListLink>
      </section>

      <section className={styles.kpopSection} aria-labelledby="kpop-heading">
        <div className={styles.sectionHeader}>
          <div className={styles.sectionHeadingGroup}>
            <h2 id="kpop-heading" className={styles.sectionTitle}>
              <span className={styles.sectionStar} aria-hidden="true">
                ★
              </span>
              K-Pop 新歌速遞
            </h2>
            <p className={styles.sectionDesc}>
              即時同步最新發行與熱門榜單，點擊封面按鈕即可試聽 30 秒預覽
            </p>
          </div>

          <div className={styles.controls}>
            <div className={styles.tabGroup} role="tablist" aria-label="榜單分類">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "newest"}
                className={`${styles.tabBtn} ${
                  mode === "newest" ? styles.tabBtnActive : ""
                }`}
                onClick={() => setMode("newest")}
              >
                最新發行
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "hk"}
                className={`${styles.tabBtn} ${
                  mode === "hk" ? styles.tabBtnActive : ""
                }`}
                onClick={() => setMode("hk")}
              >
                香港熱門
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "us"}
                className={`${styles.tabBtn} ${
                  mode === "us" ? styles.tabBtnActive : ""
                }`}
                onClick={() => setMode("us")}
              >
                歐美熱門
              </button>
            </div>

            <button
              type="button"
              className={styles.refreshBtn}
              onClick={() => {
                stopAudio()
                fetchKpopTracks()
              }}
              disabled={loading}
              aria-label="重新整理 K-Pop 榜單"
            >
              <span aria-hidden="true">↻</span>
              <span>更新</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className={styles.trackGrid} aria-busy="true" aria-label="載入 K-Pop 歌曲中">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className={styles.skeletonCard}>
                <div className={`${styles.skeletonBox} ${styles.skeletonArt}`} />
                <div className={styles.skeletonLines}>
                  <div className={`${styles.skeletonBox} ${styles.skeletonLineLg}`} />
                  <div className={`${styles.skeletonBox} ${styles.skeletonLineMd}`} />
                  <div className={`${styles.skeletonBox} ${styles.skeletonLineSm}`} />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className={styles.errorBox} role="alert">
            <p>{error}</p>
            <button
              type="button"
              className={styles.refreshBtn}
              onClick={() => fetchKpopTracks()}
            >
              重新載入
            </button>
          </div>
        ) : (
          <div className={styles.trackGrid}>
            {displayedTracks.map((track, idx) => {
              const isPlaying = playingId === track.id
              return (
                <article
                  key={`${track.region}-${track.id}`}
                  className={`${styles.trackCard} ${
                    isPlaying ? styles.trackCardPlaying : ""
                  }`}
                >
                  <div className={styles.artworkWrap}>
                    <img
                      src={track.artwork}
                      alt={`${track.title} - ${track.artist}`}
                      width={76}
                      height={76}
                      loading={idx < 4 ? "eager" : "lazy"}
                      className={styles.artwork}
                      onError={e => {
                        if (
                          track.fallbackArt &&
                          e.currentTarget.src !== track.fallbackArt
                        ) {
                          e.currentTarget.src = track.fallbackArt
                        }
                      }}
                    />
                    {mode !== "newest" && (
                      <span
                        className={`${styles.rankBadge} ${
                          track.rank <= 3 ? styles.rankBadgeTop : ""
                        }`}
                      >
                        #{track.rank}
                      </span>
                    )}
                    {track.previewUrl && (
                      <button
                        type="button"
                        className={styles.playOverlayBtn}
                        onClick={() => handleTogglePreview(track)}
                        aria-label={
                          isPlaying
                            ? `暫停試聽 ${track.title}`
                            : `試聽 ${track.title}`
                        }
                        aria-pressed={isPlaying}
                      >
                        {isPlaying ? <PauseIcon /> : <PlayIcon />}
                      </button>
                    )}
                  </div>

                  <div className={styles.trackBody}>
                    <h3 className={styles.trackTitle} title={track.title}>
                      {track.title}
                    </h3>
                    <p className={styles.trackArtist} title={track.artist}>
                      {track.artist}
                    </p>
                    <div className={styles.trackMeta}>
                      {track.releaseDate ? (
                        <time
                          className={styles.releaseDate}
                          dateTime={track.releaseDate}
                        >
                          {track.releaseDate}
                        </time>
                      ) : (
                        <span />
                      )}
                      {track.appleUrl && (
                        <a
                          href={track.appleUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.appleLink}
                        >
                          Apple Music ↗
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <p className={styles.attribution}>
          資料來源：Apple iTunes K-Pop RSS（Melon 未提供公開 API）· 試聽音訊由
          iTunes 提供（Provided courtesy of iTunes）
        </p>
      </section>

      {latestPosts.length > 0 && (
        <section className={styles.latestSection} aria-labelledby="latest-posts-heading">
          <div className={styles.latestHeader}>
            <h2 id="latest-posts-heading" className={styles.sectionTitle}>
              <span className={styles.sectionStar} aria-hidden="true">
                ★
              </span>
              最新文章
            </h2>
            <BlogListLink pagenumber={1} className={styles.viewAllLink}>
              查看全部 →
            </BlogListLink>
          </div>
          <div className={styles.postGrid}>
            {latestPosts.map(({ node }) => (
              <Link
                key={node.fields.slug}
                to={node.fields.slug}
                className={styles.postCard}
              >
                <time
                  className={styles.postCardDate}
                  dateTime={node.frontmatter.date}
                >
                  {node.frontmatter.date}
                </time>
                <h3 className={styles.postCardTitle}>
                  {node.frontmatter.title}
                </h3>
                <p className={styles.postCardExcerpt}>{node.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </Layout>
  )
}

export const query = graphql`
  query HomeLatestPostsQuery {
    allMarkdownRemark(sort: { frontmatter: { date: DESC } }, limit: 3) {
      edges {
        node {
          fields {
            slug
          }
          excerpt(pruneLength: 100)
          frontmatter {
            title
            date(formatString: "YYYY-MM-DD")
          }
        }
      }
    }
  }
`

export default IndexPage
