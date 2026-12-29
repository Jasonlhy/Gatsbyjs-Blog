import React, { useMemo, useState } from "react"
import { useStaticQuery, graphql } from "gatsby"
import TagLabel from "./tagLabel"

import * as styles from "./tagCloud.module.css"

const MOBILE_VISIBLE_COUNT = 8
const DESKTOP_VISIBLE_COUNT = 14

const TagCloud = () => {
  const [expanded, setExpanded] = useState(false)

  const data = useStaticQuery(graphql`
    query {
      allMarkdownRemark(limit: 2000) {
        group(field: { frontmatter: { tags: SELECT } }) {
          fieldValue
          totalCount
        }
      }
    }
  `)

  const sortedTags = useMemo(() => {
    const group = data?.allMarkdownRemark?.group ?? []
    return [...group].sort((a, b) => {
      if (b.totalCount !== a.totalCount) {
        return b.totalCount - a.totalCount
      }
      return a.fieldValue.localeCompare(b.fieldValue)
    })
  }, [data])

  const hasOverflowMobile = sortedTags.length > MOBILE_VISIBLE_COUNT
  const hasOverflowDesktop = sortedTags.length > DESKTOP_VISIBLE_COUNT

  return (
    <section className={styles.container} aria-label="標籤雲">
      <div className={styles.headerRow}>
        <h3 className={styles.heading}>
          <span className={styles.starMark} aria-hidden="true">
            ★
          </span>
          標籤雲
        </h3>
        <span className={styles.countBadge}>共 {sortedTags.length} 個</span>
      </div>

      <div id="tag-cloud-list" className={styles.tagList}>
        {sortedTags.map((g, idx) => {
          const { fieldValue: tagLabel, totalCount: tagCount } = g
          const hideOnMobile = !expanded && idx >= MOBILE_VISIBLE_COUNT
          const hideOnDesktop = !expanded && idx >= DESKTOP_VISIBLE_COUNT

          return (
            <div
              key={tagLabel}
              className={`${styles.labelContainer} ${
                hideOnMobile ? styles.extraMobile : ""
              } ${hideOnDesktop ? styles.extraDesktop : ""}`}
            >
              <TagLabel tag={tagLabel} isClickable={true} count={tagCount} />
            </div>
          )
        })}
      </div>

      {hasOverflowMobile && (
        <div
          className={`${styles.toggleRow} ${
            !hasOverflowDesktop ? styles.toggleMobileOnly : ""
          }`}
        >
          <button
            type="button"
            className={styles.toggleBtn}
            aria-expanded={expanded}
            aria-controls="tag-cloud-list"
            onClick={() => setExpanded(prev => !prev)}
          >
            {expanded
              ? "收起標籤 ▲"
              : `顯示全部 ${sortedTags.length} 個標籤 ▼`}
          </button>
        </div>
      )}
    </section>
  )
}

export default TagCloud
