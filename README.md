- `Gatsbyjs 5`
- `Node >= 20.19`
- `axios`: A promise-based HTTP client for making requests to APIs.
- `classnames`: A utility for conditionally joining class names together.
- `gatsby`: A framework for building fast static websites using React.
- `gatsby-plugin-image`: A Gatsby plugin for handling images.
- `gatsby-plugin-manifest`: A Gatsby plugin for generating a web app manifest file.
- `gatsby-plugin-react-helmet`: A Gatsby plugin for managing document head tags with React Helmet.
- `gatsby-plugin-sharp`: A Gatsby plugin for image processing using the Sharp library.
- `gatsby-remark-autolink-headers`: A Gatsby Remark plugin for adding links to headers in Markdown files.
- `gatsby-remark-images`: A Gatsby Remark plugin for handling images in Markdown files.
- `gatsby-remark-prismjs`: A Gatsby Remark plugin for syntax highlighting using PrismJS.
- `gatsby-source-filesystem`: A Gatsby source plugin for sourcing data from the local filesystem.
- `gatsby-transformer-remark`: A Gatsby transformer plugin for converting Markdown files to HTML.
- `gatsby-transformer-sharp`: A Gatsby transformer plugin for processing images using the Sharp library.
- `lodash`: A utility library providing many useful functions for working with arrays, objects, and more.
- `prismjs`: A library for syntax highlighting code snippets.
- `react`: A JavaScript library for building user interfaces.
- `react-content-loader`: A React component for creating SVG-based content loaders.
- `react-dom`: The entry point of the DOM-related rendering paths in React.
- `react-helmet`: A component for managing changes to the document head.
- `react-image`: A React component for displaying images.

## Local Development

```bash
nvm use # Node 22 (see .nvmrc)
npm ci
npm run develop
```

Build production static output into `public/`:

```bash
npm run build
```

## Deployment (AWS Amplify Gen 2)

- Build image: **Amazon Linux:2023** (Node.js 22)
- Build spec: [`amplify.yml`](./amplify.yml) (runs `npm ci` + `npm run build` and deploys `public/`)

## Font Loading & Performance

- Self-hosted Latin variable fonts (`Plus Jakarta Sans` & `JetBrains Mono`) live in [`static/fonts/`](./static/fonts/) and are preloaded at the top of `<head>` via [`gatsby-ssr.js`](./gatsby-ssr.js) (`fetchpriority="low"` on the secondary monospace font).
- Uses `font-display: optional` and `font-size-adjust: from-font` in [`src/global.css`](./src/global.css) to prevent post-load font flashes (FOUT) and layout shifts.
- Traditional Chinese renders instantaneously with native OS fonts (`PingFang HK`, `PingFang TC`, `Noto Sans TC`, `Microsoft JhengHei`) — zero external font domains or Typekit JS loaders.
- See [`docs/font-optimization.md`](./docs/font-optimization.md) for the full architecture and rationale.

