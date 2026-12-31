# Font Loading Optimization

## Problem Summary

Previously, pages painted with fallback fonts and then experienced a noticeable **2–4 second delayed font jump (FOUT)** after the page finished loading. Three issues in `src/components/seo.tsx` caused this:

1. **Adobe Typekit Dynamic CJK JS Loader (`xfm1vqy.js`)**: Loaded `source-han-sans-traditional` asynchronously via JavaScript. After initial render, the script had to download, scan every Chinese character in the DOM, request a generated glyph subset from Adobe's servers, download the WOFF2 subset, and finally swap the text.
2. **Four External Font Origins & Redundant Kits**: Every page connected to `fonts.googleapis.com`, `fonts.gstatic.com`, `use.typekit.net`, and `p.typekit.net`, loading Google Fonts (`Plus Jakarta Sans` + `JetBrains Mono`) alongside a redundant Typekit stylesheet (`ire8mgb.css` for `source-code-pro`).
3. **Late `<head>` Discovery**: Injecting font links via `react-helmet` placed them after Gatsby's inlined CSS and manifest/icon links, delaying discovery.

## Optimized Architecture

### 1. Self-Hosted Variable WOFF2 Fonts (`static/fonts/`)
Latin UI typography and code blocks are served directly from the site's own CDN (AWS Amplify), eliminating all third-party DNS/TLS handshakes:

| File | Font Family | Weights | Size | License |
| --- | --- | --- | --- | --- |
| `static/fonts/plus-jakarta-sans-latin.woff2` | Plus Jakarta Sans (Variable) | `200..800` | ~28 KB | SIL OFL 1.1 (via `@fontsource-variable/plus-jakarta-sans`) |
| `static/fonts/jetbrains-mono-latin.woff2` | JetBrains Mono (Variable) | `100..800` | ~40 KB | SIL OFL 1.1 (via `@fontsource-variable/jetbrains-mono`) |

Because Gatsby copies `static/` verbatim into `public/`, these files are served at deterministic paths (`/fonts/plus-jakarta-sans-latin.woff2` and `/fonts/jetbrains-mono-latin.woff2`).

### 2. Early Preloading with Priority Control (`gatsby-ssr.js`)
In `gatsby-ssr.js` (`onRenderBody`), both variable fonts are preloaded near the top of `<head>`:
- **Primary UI font** (`plus-jakarta-sans-latin.woff2`): preloaded with default high font priority and `crossOrigin="anonymous"`.
- **Secondary code font** (`jetbrains-mono-latin.woff2`): preloaded with `fetchpriority="low"` and `crossOrigin="anonymous"` so it never contends with critical initial rendering resources.

### 3. Zero Mid-Read Flash (`font-display: optional`) & Stable Fallbacks (`src/global.css`)
- **`font-display: optional`**: Gives the preloaded font a short ~100 ms block window before first paint. On normal/cached loads it renders immediately in `Plus Jakarta Sans`; on slow first visits it stays cleanly on the fallback font without swapping mid-read (zero visual "spark" and zero layout shift), while caching the font for subsequent navigations.
- **`font-size-adjust: from-font`**: Applied to `body` so fallback system fonts automatically match the x-height metrics of `Plus Jakarta Sans` (gracefully degrading in older browsers).

### 4. Instant Native Traditional Chinese Stack (`src/global.css`)
The `unicode-range` descriptors scope the self-hosted WOFF2 files to Latin characters only. Traditional Chinese text resolves immediately (0 ms network wait) to crisp native OS fonts:

```css
--font-sans: "Plus Jakarta Sans", "PingFang HK", "PingFang TC",
  "Noto Sans TC", "Microsoft JhengHei", -apple-system, BlinkMacSystemFont,
  "Segoe UI", Roboto, sans-serif;
--font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo,
  Monaco, Consolas, monospace;
```

## Verification Checklist
- Zero external requests to `fonts.googleapis.com`, `fonts.gstatic.com`, `use.typekit.net`, or `p.typekit.net`.
- Both `/fonts/plus-jakarta-sans-latin.woff2` and `/fonts/jetbrains-mono-latin.woff2` return HTTP `200` from the same origin.
- `<link rel="preload" as="font" type="font/woff2" crossorigin="anonymous">` appears at the top of `<head>` in built `public/index.html`.
- No font flash/swap after initial paint and zero layout shift across desktop and mobile viewports.
