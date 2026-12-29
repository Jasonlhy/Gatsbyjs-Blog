import React from "react"
import PropTypes from "prop-types"

const containerStyle = {
  background: "var(--bg-surface)",
  border: "1px solid var(--border-subtle)",
  borderRadius: "var(--radius-lg)",
  boxShadow: "var(--shadow-sm)",
  padding: "1.5rem 1.75rem",
}

/**
 * Rounded Default Container with elevated surface tokens
 *
 * Pass the props directly to div container
 */
const ShadowContainer = ({ style, ...props }) => {
  return <div style={{ ...containerStyle, ...style }} {...props} />
}

ShadowContainer.propTypes = {
  children: PropTypes.node.isRequired,
  style: PropTypes.object,
}

export default ShadowContainer
