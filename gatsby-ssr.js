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
    // FOUC-prevention script: syncs persisted theme preference before first paint
    React.createElement("script", {
      key: "color-scheme-init",
      dangerouslySetInnerHTML: {
        __html: `(function(){try{var s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark"){var m=document.querySelector('meta[name="color-scheme"]');if(m)m.content=s;}}catch(e){}})();`,
      },
    }),
  ])
}
