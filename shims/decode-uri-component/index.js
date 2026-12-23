"use strict"

// decode-uri-component >= 0.5.1 (which fixes the DoS advisories) is ESM-only and
// exposes the function as a default export. Legacy callers do
// `const decode = require("decode-uri-component"); decode(str)`, so re-export the
// default as module.exports. Relies on require(esm), available in Node >= 20.19.
module.exports = require("decode-uri-component-esm").default
