import React from "react"

import Layout from "../components/layout"
import SEO from "../components/seo"
import { ShadowContainer } from "../components/containers"

const ReferencePage = function () {
  return (
    <Layout highlightTab="reference">
      <SEO title="連結" keywords={[`gatsby`, `reference`, `links`]} />
      <h1 className="page-title">連結</h1>
      <ShadowContainer>
        <ol style={{ marginBottom: 0 }}>
          <li>
            <a
              href="https://google.github.io/styleguide"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Style Guide
            </a>
          </li>
          <li>
            <a
              href="https://tachingchen.com/tw/blog/how-to-do-a-code-review-by-google-1/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google 如何進行 Code Review - 1
            </a>
          </li>
        </ol>
      </ShadowContainer>
    </Layout>
  )
}

export default ReferencePage
