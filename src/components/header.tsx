import { Link } from "gatsby"
import PropTypes from "prop-types"
import React, { useCallback, useEffect, useState } from "react"

import logo from "../icons/logo_transparent.png"
import BlogListLink from "../components/blogListLink"
import SearchModal from "./searchModal"
import * as styles from "./header.module.css"

const STORAGE_KEY = "color-scheme"

function getMetaSchemeEl() {
  if (typeof document === "undefined") return null
  let meta = document.querySelector('meta[name="color-scheme"]')
  if (!meta) {
    meta = document.createElement("meta")
    meta.name = "color-scheme"
    meta.content = "light dark"
    document.head.appendChild(meta)
  }
  return meta
}

function getSystemScheme() {
  if (typeof window === "undefined") return "light"
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

function readStoredScheme() {
  try {
    const val = localStorage.getItem(STORAGE_KEY)
    return val === "light" || val === "dark" ? val : null
  } catch {
    return null
  }
}

const SunIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
)

const MoonIcon = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
)

const SearchIcon = () => (
  <svg
    width="16"
    height="16"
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
)

/**
 * Header of all Layouts
 */
const Header = function ({ siteTitle, isFullPageLayout, highlightTab }) {
  const [searchOpen, setSearchOpen] = useState(false)
  const openSearch = useCallback(() => setSearchOpen(true), [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])

  const isBlogPage =
    (typeof window !== "undefined" &&
      window.location.pathname.includes("blogs")) ||
    highlightTab === "blogs"

  const isReferencePage =
    (typeof window !== "undefined" &&
      window.location.pathname.includes("reference")) ||
    highlightTab === "reference"

  const isSearchPage =
    (typeof window !== "undefined" &&
      window.location.pathname.includes("search")) ||
    highlightTab === "search"

  useEffect(() => {
    const syncFromStorage = () => {
      const meta = getMetaSchemeEl()
      if (!meta) return
      const stored = readStoredScheme()
      meta.content = stored || "light dark"
    }
    syncFromStorage()

    const onStorage = e => {
      if (e.key === STORAGE_KEY) {
        syncFromStorage()
      }
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  const handleToggleTheme = () => {
    const meta = getMetaSchemeEl()
    if (!meta) return
    const system = getSystemScheme()
    const currentRendered =
      meta.content === "light" || meta.content === "dark"
        ? meta.content
        : system
    const target = currentRendered === "dark" ? "light" : "dark"

    try {
      if (target === system) {
        localStorage.removeItem(STORAGE_KEY)
        meta.content = "light dark"
      } else {
        localStorage.setItem(STORAGE_KEY, target)
        meta.content = target
      }
    } catch {
      meta.content = target
    }
  }

  return (
    <header className={styles.header}>
      <div
        className={`${styles.inner} ${
          isFullPageLayout ? styles.innerFull : ""
        }`}
      >
        <div className={styles.left}>
          <Link to="/" className={styles.brand}>
            <img
              key={"website-logo"}
              src={logo}
              alt=""
              width={36}
              height={36}
              className={styles.logo}
            />
            <span>{siteTitle}</span>
            <span className={styles.starMark} aria-hidden="true">
              ★
            </span>
          </Link>

          <nav aria-label="主要" className={styles.nav}>
            <BlogListLink
              pagenumber={1}
              aria-current={isBlogPage ? "page" : undefined}
              className={`${styles.navLink} ${
                isBlogPage ? styles.navLinkActive : ""
              }`}
            >
              文章列表
            </BlogListLink>

            <Link
              to="/reference/"
              activeClassName={styles.navLinkActive}
              partiallyActive={true}
              aria-current={isReferencePage ? "page" : undefined}
              className={`${styles.navLink} ${
                isReferencePage ? styles.navLinkActive : ""
              }`}
            >
              連結
            </Link>
          </nav>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={`${styles.searchBtn} ${
              isSearchPage ? styles.searchBtnActive : ""
            }`}
            onClick={openSearch}
            aria-label="搜尋文章（快捷鍵 ⌘K 或 /）"
            title="搜尋文章 (⌘K / Ctrl+K)"
          >
            <SearchIcon />
            <span className={styles.searchLabel}>搜尋</span>
            <kbd className={styles.searchKbd}>⌘K</kbd>
          </button>

          <button
            type="button"
            className={styles.themeBtn}
            onClick={handleToggleTheme}
            title="切換深淺色主題"
          >
            <span className={styles.iconToLight}>
              <SunIcon />
              <span className="sr-only">切換至淺色主題</span>
            </span>
            <span className={styles.iconToDark}>
              <MoonIcon />
              <span className="sr-only">切換至深色主題</span>
            </span>
          </button>
        </div>
      </div>

      <SearchModal
        isOpen={searchOpen}
        onOpen={openSearch}
        onClose={closeSearch}
      />
    </header>
  )
}

Header.propTypes = {
  siteTitle: PropTypes.string,
  isFullPageLayout: PropTypes.bool,
  highlightTab: PropTypes.string,
}

Header.defaultProps = {
  siteTitle: ``,
}

export default Header
