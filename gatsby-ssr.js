const React = require("react")

/**
 * Implement Gatsby's SSR (Server Side Rendering) APIs in this file.
 *
 * See: https://www.gatsbyjs.com/docs/reference/config-files/gatsby-ssr/
 */

/**
 * @type {import('gatsby').GatsbySSR['onRenderBody']}
 */
exports.onRenderBody = ({ setHtmlAttributes, setHeadComponents }) => {
  setHtmlAttributes({ lang: `zh-Hant` })
  setHeadComponents([
    React.createElement("meta", {
      key: "color-scheme-meta",
      name: "color-scheme",
      content: "light dark",
    }),
    // Preload primary Latin variable font early so font-display: optional hits first paint
    React.createElement("link", {
      key: "preload-font-sans",
      rel: "preload",
      href: "/fonts/plus-jakarta-sans-latin.woff2",
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous",
    }),
    // Secondary monospace font preloaded with low priority to avoid network contention
    React.createElement("link", {
      key: "preload-font-mono",
      rel: "preload",
      href: "/fonts/jetbrains-mono-latin.woff2",
      as: "font",
      type: "font/woff2",
      fetchpriority: "low",
      crossOrigin: "anonymous",
    }),
    // FOUC-prevention script: syncs persisted theme preference before first paint
    React.createElement("script", {
      key: "color-scheme-init",
      dangerouslySetInnerHTML: {
        __html: `(function(){try{var s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark"){var m=document.querySelector('meta[name="color-scheme"]');if(m)m.content=s;}}catch(e){}})();`,
      },
    }),
  ])
}
