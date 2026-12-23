import React from "react"
import { Link } from "gatsby"
import classNames from "classnames"

import { ShadowContainer } from "../components/containers"
import TagList from "../components/tagList"
import PropTypes from "prop-types"

import * as styles from "./blogItem.module.css"

class BlogItem extends React.Component {
  /**
   * const { pageY, pageX } = location.state
   * const { currentPage, numPages } = pageContext
   *
   * @param {*} props
   *
   */
  constructor (props) {
    super(props)
    this.state = {}
    this.rootRef = React.createRef()
  }

  scrollToFocus () {
    const { isFocus } = this.props

    if (isFocus) {
      const focusBlogItem = this.rootRef.current

      // Request browser to scroll as soon as possible
      setTimeout(function () {
        requestAnimationFrame(function () {
          focusBlogItem?.scrollIntoView()
        })
      }, 0)
    }
  }

  componentDidMount () {
    this.scrollToFocus()
  }

  componentDidUpdate () {
    this.scrollToFocus()
  }

  render () {
    const {
      slug,
      excerpt,
      tags,
      date,
      update,
      title,
      navigateHandler,
      isFocus,
    } = this.props
    const blogItemClasses = isFocus
      ? classNames(styles.blogItem, styles.blogItemFocus)
      : styles.blogItem

    return (
      <div
        ref={this.rootRef}
        className={styles.blogItemLink}
        data-slug={slug}
        onClick={navigateHandler}
      >
        <Link
          to={slug}
          style={{
            color: "inherit",
            display: "block",
          }}
        >
          <ShadowContainer className={blogItemClasses}>
            <article>
              <div
                className={styles.blogItemInfo}
                style={{
                  marginBottom: "1.0875rem",
                }}
              >
                <h2 itemProp="name">{title}</h2>
                <TagList tags={tags} isClickable={false} />
                <div style={{ fontSize: "80%" }}>
                  <time dateTime={date} style={{ marginRight: "1rem" }}>
                    建立: {date}
                  </time>
                  {update && <time dateTime={update}>更新: {update}</time>}
                </div>
              </div>

              <p
                className={styles.exceptContainer}
                itemProp="description"
                dangerouslySetInnerHTML={{ __html: excerpt }}
              />
            </article>
          </ShadowContainer>
        </Link>
      </div>
    )
  }
}

BlogItem.propTypes = {
  slug: PropTypes.string.isRequired,
  excerpt: PropTypes.string.isRequired,
  date: PropTypes.string.isRequired,
  update: PropTypes.string,
  title: PropTypes.string.isRequired,
  navigateHandler: PropTypes.func,
  isFocus: PropTypes.bool.isRequired,
}

export default BlogItem
