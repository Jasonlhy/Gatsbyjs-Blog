/**
 * Layout component that queries for data
 * with Gatsby's StaticQuery component
 *
 * See: https://www.gatsbyjs.org/docs/static-query/
 */

import React from "react"
import PropTypes from "prop-types"
import { StaticQuery, graphql } from "gatsby"

import Header from "./header"
import Footer from "./footer"
import useMedia from "../hooks/use-media"
import "./layout.css"

/**
 * The layout designed for blog, with header left and right component
 *
 * @param {*} param0
 */
const BlogLayout = ({ header, left, right }) => {
  // TODO: fix back page issue
  const deviceType =
    (typeof window !== "undefined" &&
      window.matchMedia("(min-width: 550px)")) ||
    "Mobile"

  const displayType = useMedia(
    // Media queries
    ["(min-width: 550px)"],
    // Column counts (relates to above media queries by array index)
    ["Desktop"],
    // Default column count
    deviceType
  )

  return (
    <StaticQuery
      query={graphql`
        query SiteTitleQueryInBlog {
          site {
            siteMetadata {
              title
            }
          }
        }
      `}
      render={data => (
        <>
          <Header
            siteTitle={data.site.siteMetadata.title}
            isFullPageLayout={true}
            highlightTab="blogs"
          />
          <div
            className="layoutSmallScreenPadding"
            style={{
              margin: "0 auto",
              maxWidth: 1320,
            }}
          >
            <div className="layout-header">{header}</div>

            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: displayType === "Desktop" ? "1.5rem" : 0,
                marginBottom: "1rem",
              }}
            >
              <main style={{ minWidth: 0, flex: "1 1 auto" }}>
                {left}
              </main>

              {displayType === "Desktop" ? (
                <aside
                  style={{
                    flex: "0 0 268px",
                    position: "sticky",
                    top: "4.75rem",
                    borderRadius: "var(--radius-lg)",
                    border: "1px solid var(--border-subtle)",
                    boxShadow: "var(--shadow-sm)",
                    backgroundColor: "var(--bg-surface)",
                    overflow: "hidden",
                  }}
                >
                  {right}
                </aside>
              ) : (
                right
              )}
            </div>

            <Footer />
          </div>
        </>
      )}
    />
  )
}

BlogLayout.propTypes = {
  header: PropTypes.node.isRequired,
  left: PropTypes.node,
  right: PropTypes.node,
}

export default BlogLayout
