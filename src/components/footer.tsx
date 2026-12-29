import React from "react"
import { useStaticQuery, graphql } from "gatsby"
import TagCloud from "./tagCloud"
import * as styles from "./footer.module.css"

function Footer() {
  const { site } = useStaticQuery(graphql`
    query FooterMetaQuery {
      site {
        siteMetadata {
          title
          gitCommit
          gitCommitUrl
          updatedAt
          updatedAtDisplay
        }
      }
    }
  `)

  const { title, gitCommit, gitCommitUrl, updatedAt, updatedAtDisplay } =
    site.siteMetadata

  return (
    <footer className={styles.footer}>
      <div className={styles.tagCloudWrap}>
        <TagCloud />
      </div>
      <div className={styles.metaBar}>
        <div className={styles.credits}>
          <span>
            © {new Date().getFullYear()} {title}
          </span>
          <span className={styles.dot} aria-hidden="true">
            ·
          </span>
          <span>
            Built with{" "}
            <a
              href="https://www.gatsbyjs.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Gatsby
            </a>
          </span>
          <span className={styles.dot} aria-hidden="true">
            ·
          </span>
          <span>
            Hosted on{" "}
            <a
              href="https://aws.amazon.com/amplify/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Amplify
            </a>
          </span>
        </div>

        <div className={styles.buildInfo}>
          <a
            href={gitCommitUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.versionBadge}
            title={`Git commit ${gitCommit}`}
          >
            <span aria-hidden="true">⎇</span>
            <span>git:{gitCommit}</span>
          </a>
          <span className={styles.dot} aria-hidden="true">
            ·
          </span>
          <span className={styles.updatedTime}>
            更新時間：
            <time dateTime={updatedAt}>{updatedAtDisplay}</time>
          </span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
