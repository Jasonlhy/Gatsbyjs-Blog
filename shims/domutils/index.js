"use strict"

// domutils >= 4.1.0 fixes the deep-nesting DoS advisories but is ESM-only and no
// longer re-exports domhandler's node guards or `findOneChild`. css-select@4/5
// (used by cheerio, node-html-parser and renderkid) uses domutils as its default
// adapter and calls those helpers, so add them back here.
// Relies on require(esm), available in Node >= 20.19.
const domutils = require("domutils-esm")
const { isTag, isCDATA, isText, isComment, isDocument, hasChildren } = require("domhandler")

module.exports = {
  ...domutils,
  isTag,
  isCDATA,
  isText,
  isComment,
  isDocument,
  hasChildren,
  findOneChild: (test, nodes) => nodes.find(test),
}
