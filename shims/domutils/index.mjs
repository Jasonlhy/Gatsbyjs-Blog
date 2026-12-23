// ESM entrypoint for consumers like htmlparser2@12 (used by sanitize-html).
export * from "domutils-esm"
export {
  isTag,
  isCDATA,
  isText,
  isComment,
  isDocument,
  hasChildren,
} from "domhandler"

export function findOneChild(test, nodes) {
  return nodes.find(test)
}
