"use strict"

// Gatsby (gatsby-source-filesystem, gatsby-core-utils) still calls the
// file-type@16 API: fileType.fromBuffer(), fileType.fromFile(), fileType.fromStream().
// file-type >= 21.3.1 (which fixes the ASF-parser infinite loop advisory) is
// ESM-only and renamed these functions, so adapt them here. All functions are
// async, so a lazy dynamic import() works on every supported Node version.
let modulePromise
const load = () => (modulePromise ??= import("file-type-esm"))

module.exports = {
  fromBuffer: async input => (await load()).fileTypeFromBuffer(input),
  fromFile: async path => (await load()).fileTypeFromFile(path),
  fromStream: async stream => (await load()).fileTypeFromStream(stream),
}
