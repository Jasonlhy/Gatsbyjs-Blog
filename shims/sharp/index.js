"use strict"

// Gatsby 5's query-engine webpack bundler was built for sharp@0.32 (which kept
// libvips inside sharp/vendor). In sharp >= 0.33, the native addon lives in
// @img/sharp-<platform> and dynamically links libvips-cpp from the sibling
// @img/sharp-libvips-<platform>/lib via RPATH ($ORIGIN/../../sharp-libvips-<platform>/lib).
// Referencing the platform libvips directory via path.join(__dirname, ...) causes
// @vercel/webpack-asset-relocator-loader to emit libvips-cpp into the query-engine
// assets directory, and we link it at the RPATH location before loading sharp.
const fs = require("fs")
const path = require("path")

function stageLibvipsForQueryEngine() {
  if (typeof __webpack_require__ !== "function") {
    return
  }

  const candidates = [
    ["linux-x64", path.join(__dirname, "../../node_modules/@img/sharp-libvips-linux-x64/lib")],
    ["linux-arm64", path.join(__dirname, "../../node_modules/@img/sharp-libvips-linux-arm64/lib")],
    ["linux-arm", path.join(__dirname, "../../node_modules/@img/sharp-libvips-linux-arm/lib")],
    ["linuxmusl-x64", path.join(__dirname, "../../node_modules/@img/sharp-libvips-linuxmusl-x64/lib")],
    ["linuxmusl-arm64", path.join(__dirname, "../../node_modules/@img/sharp-libvips-linuxmusl-arm64/lib")],
    ["darwin-arm64", path.join(__dirname, "../../node_modules/@img/sharp-libvips-darwin-arm64/lib")],
    ["darwin-x64", path.join(__dirname, "../../node_modules/@img/sharp-libvips-darwin-x64/lib")],
  ]

  for (const [platform, libDir] of candidates) {
    if (!libDir || !fs.existsSync(libDir)) {
      continue
    }

    const targetDir = path.join(__dirname, `sharp-libvips-${platform}`, "lib")
    try {
      fs.mkdirSync(targetDir, { recursive: true })
      for (const entry of fs.readdirSync(libDir)) {
        if (!entry.startsWith("libvips-cpp")) {
          continue
        }
        const src = path.join(libDir, entry)
        const dst = path.join(targetDir, entry)
        if (!fs.existsSync(dst)) {
          fs.symlinkSync(src, dst)
        }
      }
    } catch {
      // Ignore read-only / race errors if already staged
    }
  }
}

stageLibvipsForQueryEngine()

module.exports = require("sharp-latest")
