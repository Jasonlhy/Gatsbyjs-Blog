/**
 * Configure your Gatsby site with this file.
 *
 * See: https://www.gatsbyjs.com/docs/reference/config-files/gatsby-config/
 */

const { execSync } = require("child_process")

function getGitMeta() {
  const safeExec = cmd => {
    try {
      return execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim()
    } catch {
      return ""
    }
  }

  const fullHash =
    safeExec("git rev-parse HEAD") || process.env.AWS_COMMIT_ID || ""
  const shortHash =
    safeExec("git rev-parse --short HEAD") ||
    (fullHash ? fullHash.slice(0, 7) : "dev")
  const updatedIso =
    safeExec("git log -1 --format=%cI") || new Date().toISOString()

  const updatedDate = new Date(updatedIso)
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Hong_Kong",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .formatToParts(updatedDate)
    .reduce((acc, p) => {
      acc[p.type] = p.value
      return acc
    }, {})

  const updatedAtDisplay = `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute} HKT`

  return {
    gitCommit: shortHash,
    gitCommitUrl: fullHash
      ? `https://github.com/Jasonlhy/Gatsbyjs-Blog/commit/${fullHash}`
      : `https://github.com/Jasonlhy/Gatsbyjs-Blog`,
    updatedAt: updatedIso,
    updatedAtDisplay,
  }
}

const gitMeta = getGitMeta()

/**
 * @type {import('gatsby').GatsbyConfig}
 */
module.exports = {
  siteMetadata: {
    title: `Life 4 J`,
    description: `Just some recodings`,
    author: `jasonlhy`,
    siteUrl: `https://jasonlhy.com`,
    ...gitMeta,
  },
  plugins: [
    `gatsby-plugin-image`,
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `images`,
        path: `${__dirname}/src/images`,
      },
    },
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        path: `${__dirname}/src/markdown`,
        name: "markdown-pages",
      },
    },
    {
      resolve: `gatsby-transformer-remark`,
      options: {
        plugins: [
          // Need this to work with TOC ..
          `gatsby-remark-autolink-headers`,
          {
            // Synax highlight
            resolve: `gatsby-remark-prismjs`,
            options: {
              // Class prefix for <pre> tags containing syntax highlighting;
              // defaults to 'language-' (eg <pre class="language-js">).
              // If your site loads Prism into the browser at runtime,
              // (eg for use with libraries like react-live),
              // you may use this to prevent Prism from re-processing syntax.
              // This is an uncommon use-case though;
              // If you're unsure, it's best to use the default value.
              classPrefix: "language-",
              // This is used to allow setting a language for inline code
              // (i.e. single backticks) by creating a separator.
              // This separator is a string and will do no white-space
              // stripping.
              // A suggested value for English speakers is the non-ascii
              // character '›'.
              inlineCodeMarker: null,
              // This lets you set up language aliases.  For example,
              // setting this to '{ sh: "bash" }' will let you use
              // the language "sh" which will highlight using the
              // bash highlighter.
              aliases: {},
              // This toggles the display of line numbers globally alongside the code.
              // To use it, add the following line in src/layouts/index.js
              // right after importing the prism color scheme:
              //  `require("prismjs/plugins/line-numbers/prism-line-numbers.css");`
              // Defaults to false.
              // If you wish to only show line numbers on certain code blocks,
              // leave false and use the {numberLines: true} syntax below
              showLineNumbers: false,
              // If setting this to true, the parser won't handle and highlight inline
              // code used in markdown i.e. single backtick code like `this`.
              noInlineHighlight: false,
              copy: true
            },
          },
          // Images in Markdown
          {
            resolve: 'gatsby-remark-images',
            options: {
              maxWidth: 970,
            },
          },
        ],
      },
    },
    `gatsby-transformer-sharp`,
    `gatsby-plugin-sharp`,
    {
      resolve: `gatsby-plugin-manifest`,
      options: {
        name: `Life 4 J`,
        short_name: `Life 4 J`,
        start_url: `/`,
        background_color: `#f6f6fa`,
        theme_color: `#3949ab`,
        display: `minimal-ui`,
        icon: `src/images/gatsby-icon.png`, // This path is relative to the root of the site.
      },
    },
    `gatsby-plugin-react-helmet`,
  ],
}
