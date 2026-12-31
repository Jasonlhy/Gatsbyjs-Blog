import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Link, navigate } from "gatsby"
import {
  loadSearchIndex,
  searchPosts,
  splitHighlightSegments,
  SearchPostItem,
} from "../utils/blogSearch"
import * as styles from "./searchModal.module.css"

const QUICK_TAGS = ["Hexo", "Scala", "JavaScript", "Dynamic Programming", "Git", "Haskell"]

const HighlightText = ({ text, query }: { text: string; query: string }) => {
  const segments = splitHighlightSegments(text, query)
  return (
    <>
      {segments.map((seg, i) =>
        seg.match ? (
          <mark key={i} className={styles.mark}>
            {seg.text}
          </mark>
        ) : (
          <React.Fragment key={i}>{seg.text}</React.Fragment>
        )
      )}
    </>
  )
}

interface SearchModalProps {
  isOpen: boolean
  onOpen: () => void
  onClose: () => void
}

const SearchModal = ({ isOpen, onOpen, onClose }: SearchModalProps) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const [posts, setPosts] = useState<SearchPostItem[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)

  const ensureIndexLoaded = useCallback(() => {
    if (posts.length > 0 || loading) return
    setLoading(true)
    setLoadError(false)
    loadSearchIndex()
      .then(data => {
        setPosts(data)
        setLoading(false)
      })
      .catch(() => {
        setLoadError(true)
        setLoading(false)
      })
  }, [posts.length, loading])

  // Global keyboard shortcuts: Cmd/Ctrl+K or "/" outside editable fields
  useEffect(() => {
    if (typeof window === "undefined") return
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        if (isOpen) {
          onClose()
        } else {
          onOpen()
        }
        return
      }
      if (event.key === "/" && !isOpen && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const target = event.target as HTMLElement | null
        const tag = target?.tagName?.toLowerCase()
        if (
          tag === "input" ||
          tag === "textarea" ||
          tag === "select" ||
          target?.isContentEditable
        ) {
          return
        }
        event.preventDefault()
        onOpen()
      }
    }
    window.addEventListener("keydown", onGlobalKeyDown)
    return () => window.removeEventListener("keydown", onGlobalKeyDown)
  }, [isOpen, onOpen, onClose])

  // Sync React isOpen prop with native <dialog>.showModal() / .close()
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen) {
      ensureIndexLoaded()
      if (!dialog.open) {
        dialog.showModal()
      }
      requestAnimationFrame(() => {
        inputRef.current?.focus()
        inputRef.current?.select()
      })
    } else if (dialog.open) {
      dialog.close()
    }
  }, [isOpen, ensureIndexLoaded])

  // Sync native close/Esc/light-dismiss events + Safari fallback for closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => {
      onClose()
    }
    dialog.addEventListener("close", handleClose)

    // Fallback for browsers without native closedby="any" support (e.g. Safari)
    const supportsClosedBy =
      typeof HTMLDialogElement !== "undefined" &&
      "closedBy" in HTMLDialogElement.prototype

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target !== dialog) return
      const rect = dialog.getBoundingClientRect()
      const isDialogContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      if (!isDialogContent) {
        dialog.close()
      }
    }

    if (!supportsClosedBy) {
      dialog.addEventListener("click", handleBackdropClick)
    }

    return () => {
      dialog.removeEventListener("close", handleClose)
      if (!supportsClosedBy) {
        dialog.removeEventListener("click", handleBackdropClick)
      }
    }
  }, [onClose])

  const results = useMemo(() => searchPosts(posts, query), [posts, query])
  const trimmedQuery = query.trim()
  const recentPosts = useMemo(() => posts.slice(0, 5), [posts])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const goToSlug = (slug: string) => {
    onClose()
    navigate(slug)
  }

  const goToFullSearch = () => {
    const target = trimmedQuery
      ? `/search/?q=${encodeURIComponent(trimmedQuery)}`
      : "/search/"
    onClose()
    navigate(target)
  }

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (trimmedQuery && results.length > 0) {
      const chosen = results[activeIndex] || results[0]
      goToSlug(chosen.post.slug)
    } else {
      goToFullSearch()
    }
  }

  // IME-safe Enter handling + ArrowUp/ArrowDown keyboard navigation
  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const navCount = trimmedQuery ? results.length : recentPosts.length

    if (event.key === "ArrowDown" && navCount > 0) {
      event.preventDefault()
      setActiveIndex(prev => (prev + 1) % navCount)
      return
    }
    if (event.key === "ArrowUp" && navCount > 0) {
      event.preventDefault()
      setActiveIndex(prev => (prev - 1 + navCount) % navCount)
      return
    }
    if (event.key === "Enter") {
      event.preventDefault()
      if (event.nativeEvent.isComposing || event.keyCode === 229) {
        return
      }
      if (trimmedQuery && results.length > 0) {
        const chosen = results[activeIndex] || results[0]
        goToSlug(chosen.post.slug)
      } else if (!trimmedQuery && recentPosts.length > 0) {
        const chosen = recentPosts[activeIndex] || recentPosts[0]
        goToSlug(chosen.slug)
      } else {
        goToFullSearch()
      }
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="site-search-title"
      {...({ closedby: "any" } as Record<string, unknown>)}
    >
      <div className={styles.modalShell}>
        <div className={styles.modalHeader}>
          <h2 id="site-search-title" className={styles.modalTitle}>
            <span className={styles.starMark} aria-hidden="true">
              ★
            </span>
            搜尋文章
          </h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="關閉搜尋視窗"
          >
            ✕
          </button>
        </div>

        <form className={styles.searchForm} role="search" onSubmit={handleFormSubmit}>
          <label htmlFor="site-search-input" className="sr-only">
            輸入關鍵字搜尋文章標題、標籤或內容
          </label>
          <div className={styles.inputWrap}>
            <svg
              className={styles.searchIcon}
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              ref={inputRef}
              id="site-search-input"
              type="search"
              className={styles.searchInput}
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="搜尋標題、標籤或文章內容…（例：Scala、Git、筆記）"
              autoComplete="off"
              spellCheck={false}
            />
            {query && (
              <button
                type="button"
                className={styles.clearBtn}
                onClick={() => {
                  setQuery("")
                  inputRef.current?.focus()
                }}
                aria-label="清除搜尋文字"
              >
                清除
              </button>
            )}
            <button type="submit" className={styles.submitBtn}>
              前往
            </button>
          </div>
        </form>

        <div className={styles.body}>
          {loading && (
            <p className={styles.statusText}>正在載入文章索引…</p>
          )}

          {loadError && !loading && (
            <p className={styles.statusText}>
              無法載入搜尋索引，請前往{" "}
              <Link to="/search/" onClick={onClose}>
                完整搜尋頁
              </Link>
              。
            </p>
          )}

          {!loading && !loadError && !trimmedQuery && (
            <div className={styles.emptyState}>
              <div className={styles.quickSection}>
                <p className={styles.sectionLabel}>熱門關鍵字</p>
                <div className={styles.quickChips}>
                  {QUICK_TAGS.map(tag => (
                    <button
                      key={tag}
                      type="button"
                      className={styles.quickChip}
                      onClick={() => {
                        setQuery(tag)
                        inputRef.current?.focus()
                      }}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {recentPosts.length > 0 && (
                <div className={styles.quickSection}>
                  <p className={styles.sectionLabel}>最新文章</p>
                  <ul className={styles.resultList}>
                    {recentPosts.map((post, idx) => (
                      <li key={post.slug}>
                        <Link
                          to={post.slug}
                          onClick={onClose}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`${styles.resultItem} ${
                            idx === activeIndex ? styles.resultItemActive : ""
                          }`}
                        >
                          <div className={styles.resultTop}>
                            <span className={styles.resultTitle}>{post.title}</span>
                            <span className={styles.resultDate}>{post.date}</span>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {!loading && !loadError && trimmedQuery && (
            <>
              <div className={styles.resultMeta}>
                <span>
                  找到 <strong>{results.length}</strong> 篇相關文章
                </span>
                <button
                  type="button"
                  className={styles.fullPageLink}
                  onClick={goToFullSearch}
                >
                  在完整搜尋頁檢視 →
                </button>
              </div>

              {results.length === 0 ? (
                <p className={styles.statusText}>
                  找不到包含「<strong>{trimmedQuery}</strong>」的文章，試試其他關鍵字或標籤？
                </p>
              ) : (
                <ul className={styles.resultList}>
                  {results.slice(0, 12).map((item, idx) => (
                    <li key={item.post.slug}>
                      <Link
                        to={item.post.slug}
                        onClick={onClose}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={`${styles.resultItem} ${
                          idx === activeIndex ? styles.resultItemActive : ""
                        }`}
                      >
                        <div className={styles.resultTop}>
                          <span className={styles.resultTitle}>
                            <HighlightText text={item.post.title} query={trimmedQuery} />
                          </span>
                          <span className={styles.resultDate}>{item.post.date}</span>
                        </div>
                        {item.snippet && (
                          <p className={styles.resultSnippet}>
                            <HighlightText text={item.snippet} query={trimmedQuery} />
                          </p>
                        )}
                        {item.post.tags.length > 0 && (
                          <div className={styles.resultTags}>
                            {item.post.tags.slice(0, 4).map(tag => (
                              <span key={tag} className={styles.resultTag}>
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
            </>
          )}
        </div>

        <div className={styles.modalFooter}>
          <span className={styles.kbdHint}>
            <kbd>↑</kbd> <kbd>↓</kbd> 選擇 · <kbd>Enter</kbd> 開啟 · <kbd>Esc</kbd> 關閉
          </span>
          <Link to="/search/" onClick={onClose} className={styles.footerSearchLink}>
            完整搜尋頁
          </Link>
        </div>
      </div>
    </dialog>
  )
}

export default SearchModal
