/**
 * Implement Gatsby's Node APIs in this file.
 *
 * See: https://www.gatsbyjs.com/docs/reference/config-files/gatsby-node/
 */

const fs = require("fs")
const path = require("path")
const { createFilePath } = require("gatsby-source-filesystem")
const _ = require("lodash")

/**
 * Strip markdown syntax into compact plain text for client-side search indexing.
 */
function stripMarkdownForSearch(raw = "") {
  return String(raw)
    .replace(/\{%[\s\S]*?%\}/g, " ") // remove legacy Hexo shortcodes
    .replace(/```[\w-]*\n?/g, " ") // remove fenced code delimiters while keeping code text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // remove markdown images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // keep link labels, drop URLs
    .replace(/<[^>]+>/g, " ") // strip inline HTML tags
    .replace(/[#>*_`~|]+/g, " ") // strip markdown punctuation
    .replace(/\s+/g, " ")
    .trim()
}

async function generateSearchIndex(graphql) {
  const result = await graphql(`
    {
      allMarkdownRemark(
        sort: { frontmatter: { date: DESC } }
        limit: 2000
      ) {
        edges {
          node {
            fields {
              slug
            }
            excerpt(pruneLength: 160)
            rawMarkdownBody
            frontmatter {
              title
              date(formatString: "YYYY-MM-DD")
              tags
            }
          }
        }
      }
    }
  `)

  if (result.errors) {
    throw result.errors
  }

  const indexData = result.data.allMarkdownRemark.edges.map(({ node }) => ({
    slug: node.fields.slug,
    title: node.frontmatter.title || "",
    date: node.frontmatter.date || "",
    tags: Array.isArray(node.frontmatter.tags) ? node.frontmatter.tags : [],
    excerpt: node.excerpt || "",
    content: stripMarkdownForSearch(node.rawMarkdownBody),
  }))

  const publicDir = path.join(__dirname, "public")
  fs.mkdirSync(publicDir, { recursive: true })
  fs.writeFileSync(
    path.join(publicDir, "search-index.json"),
    JSON.stringify(indexData),
    "utf8"
  )
}

/**
 * Create blog pages dynamically from markdown files
 * Each blog post will have its own page created from a template component
 * 
 * @param {*} graphql - Gatsby's graphql function
 * @param {*} createPage - Gatsby's createPage function
 * @returns 
 */
function createBlogPages (graphql, createPage) {
  return graphql(`
    {
      allMarkdownRemark(
        sort: { frontmatter: { date: DESC } }
        limit: 1000
      ) {
        edges {
          node {
            fields {
              slug
            }
            frontmatter {
              title
              path
              categories
            }
          }
        }
      }
    }
  `).then(result => {
    if (result.errors) {
      return Promise.reject(result.errors)
    }

    // Create blog list page
    const posts = result.data.allMarkdownRemark.edges
    const postsPerPage = 6
    const numPages = Math.ceil(posts.length / postsPerPage)
    const blogListTemplate = path.resolve("./src/templates/blogs.js")
    Array.from({ length: numPages }).forEach((_, i) => {
      createPage({
        path: i === 0 ? `/blogs` : `/blogs/${i + 1}`,
        component: blogListTemplate,
        context: {
          limit: postsPerPage,
          skip: i * postsPerPage,
          currentPage: i + 1,
          numPages: numPages,
        },
      })
    })
  })
}
/**
 * Create tag pages and blog pages dynamically from markdown files.
 * Each tag pages and each blog blog post will have their own page created from a template component
 * 
 * @param {*} graphql - Gatsby's graphql function
 * @param {*} createPage - Gatsby's createPage function
 * @returns 
 */
function createTagPages (graphql, createPage) {
  return graphql(`
    {
      allMarkdownRemark(
        sort: { frontmatter: { date: DESC } }
        limit: 2000
      ) {
        edges {
          node {
            fields {
              slug
            }
            frontmatter {
              tags
            }
          }
        }
      }
    }
  `).then(result => {
    if (result.errors) {
      return Promise.reject(result.errors)
    }

    // Create page of each markdown page
    const posts = result.data.allMarkdownRemark.edges
    const blogPostTemplate = path.resolve(`src/templates/blogTemplate.js`)
    posts.forEach(({ node }) => {
      createPage({
        path: node.fields.slug,
        component: blogPostTemplate,
        context: {
          slug: node.fields.slug
        },
      })
    })

    // Create blog tags page with kebabCase
    const tagTemplate = path.resolve("./src/templates/tagPage.js")

    let tags = []
    _.each(posts, edge => {
      if (_.get(edge, "node.frontmatter.tags")) {
        tags = tags.concat(edge.node.frontmatter.tags)
      }
    })
    tags = _.uniq(tags)

    tags.forEach(tag => {
      createPage({
        path: `/tags/${_.kebabCase(tag)}/`,
        component: tagTemplate,
        context: {
          tag: tag
        },
      })
    })
  })
}

/**
 * @type {import('gatsby').GatsbyNode['createPages']}
 */
exports.createPages = async ({ actions, graphql }) => {
  const { createPage } = actions
  createPage({
    path: "/using-dsg",
    component: require.resolve("./src/templates/using-dsg.js"),
    context: {},
    defer: true,
  })

  await createBlogPages(graphql, createPage);
  await createTagPages(graphql, createPage);
  await generateSearchIndex(graphql);

  // const createPagePromises = [
  //   createBlogPages(graphql, createPage),
  //   createTagPages(graphql, createPage)
  // ];
  // return Promise.all(createPagePromises)
}

// slug is need for the table of content
// slug can be created from the file path
exports.onCreateNode = ({ node, actions, getNode }) => {
  const { createNodeField } = actions

  if (node.internal.type === `MarkdownRemark`) {
    const value = createFilePath({ node, getNode })
    // console.log("node type: ", node.internal.type);
    // console.log("createNodeField: ", createNodeField);
    // console.log("getNode: ", getNode);
    // console.log("value: ", value);

    createNodeField({
      name: `slug`,
      node,
      value,
    })
  }
}