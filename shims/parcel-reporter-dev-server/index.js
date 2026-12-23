"use strict"

// gatsby-parcel-config lists @parcel/reporter-dev-server as a reporter, but Gatsby
// never runs Parcel's dev server (it only compiles gatsby-config/gatsby-node).
// The patched reporter (>= 2.16.4) requires a newer @parcel/core than Gatsby ships,
// so replace it with a reporter that does nothing.
const { Reporter } = require("@parcel/plugin")

module.exports = new Reporter({
  report() {},
})
