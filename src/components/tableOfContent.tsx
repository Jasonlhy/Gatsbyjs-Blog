import React, { useEffect, useState, useMemo } from "react"
import PropTypes, { func } from "prop-types"
import { Container } from "./containers"

//import smoothscroll from "smoothscroll-polyfill"
import addIcon from "../icons/add.svg"
import useMedia from "../hooks/use-media"
import classNames from "classnames"

import * as styles from "./tableOfContent.module.css"

/**
 * Table of Content of the article
 *
 * @param {*} props
 */
const TableOfContent = function (props) {
  const [isFloatingMenuOpen, setIsFloatingMenuOpen] = useState(false)
  const displayType = useMedia(
    // Media queries
    ["(min-width: 550px)"],
    // Column counts (relates to above media queries by array index)
    ["Desktop"],
    // Default column count
    "Mobile"
  )
  // console.log("displayType: " + displayType);

  // Like component did mount and component did unmount
  useEffect(function () {
    // Delay the polyfill step
    // https://github.com/gatsbyjs/gatsby/issues/309
    // smoothscroll.polyfill()
  })

  const _closeMenu = function () {
    setIsFloatingMenuOpen(false)
  }

  const handleToggleMenu = function () {
    setIsFloatingMenuOpen(!isFloatingMenuOpen)
  }

  /**
   * Scroll to the heading with JavaScript instead of using browser anchor because it will lose the router information
   *
   * @param {*} event - OnClick event which targets <a> element
   * @memberof TableOfContent
   */
  const _scrollToHeading = function (event) {
    // need to use /g flag to replaceAll...
    const target = event.target
    const headingAnchor = target.href
    const headingIdx = headingAnchor.indexOf("#")

    if (headingIdx >= 0) {
      const headingIdSelector = decodeURI(headingAnchor.substring(headingIdx))
      const heading = document.querySelector(headingIdSelector)

      if (heading) {
        heading.scrollIntoView({ behavior: "smooth" })
        event.preventDefault()
      } else {
        console.error(
          "Can't find heading with Id selector: ",
          headingIdSelector
        )
      }
    }
  }

  // Little hack for <a> event bubbling
  const handleTocClickDesktop = function (event) {
    const target = event.target
    if (target.tagName === "A") {
      _scrollToHeading(event)
    }
  }

  // Little hack for <a> event bubbling
  const handleTocClickMobile = function (event) {
    const target = event.target
    if (target.tagName === "A") {
      _scrollToHeading(event)
      _closeMenu()
    }
  }

  const menuState = useMemo(() => (isFloatingMenuOpen ? "open" : "close"), [
    isFloatingMenuOpen,
  ])

  const tocContent = (
    <nav aria-label="文章目錄">
      <div
        style={{
          background: "#131524",
          borderBottom: "3px solid #f4c430",
          margin: "-1.0875rem -1.0875rem 0.9rem",
          padding: "0.85rem 1.1rem",
        }}
      >
        <h3
          style={{
            color: "#f4c430",
            fontSize: "0.95rem",
            letterSpacing: "0.04em",
            margin: 0,
          }}
        >
          ★ 在此文章
        </h3>
      </div>
      <div dangerouslySetInnerHTML={{ __html: props.toc }} />
    </nav>
  )

  // TODO: No idea how to build TOC from raw HTML to JSX element
  const toc =
    displayType === "Desktop" ? (
      <Container
        className={classNames(styles.toc, styles.tocDesktop)}
        onClick={handleTocClickDesktop}
      >
        {tocContent}
      </Container>
    ) : (
      <>
        <Container
          id="toc-phone-panel"
          className={classNames(styles.toc, styles.tocPhone)}
          data-menu={menuState}
          onClick={handleTocClickMobile}
          // Keep the visually hidden menu out of the tab order / accessibility tree
          {...({ inert: isFloatingMenuOpen ? undefined : "" } as any)}
        >
          <div className={styles.center}>{tocContent}</div>
        </Container>
        <button
          type="button"
          className={styles.floatingMenu}
          data-menu={menuState}
          aria-label="文章目錄"
          aria-expanded={isFloatingMenuOpen}
          aria-controls="toc-phone-panel"
          onClick={handleToggleMenu}
        >
          <img className={styles.sign} src={addIcon} alt="" />
        </button>
      </>
    )

  return <>{toc}</>
}

TableOfContent.propTypes = {
  toc: PropTypes.string.isRequired,
}

export default TableOfContent
