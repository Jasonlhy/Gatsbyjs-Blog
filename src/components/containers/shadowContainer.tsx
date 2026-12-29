import React from "react"
import PropTypes from "prop-types"

const containerStyle = {
  background: "var(--bg-surface)",
  border: "2px solid var(--border-ink)",
  borderRadius: "var(--radius-md)",
  boxShadow: "var(--shadow-sm)",
  padding: "1.5rem 1.75rem",
}

/**
 * Framed manga-editorial container with JoJo Part 3 ink border & offset shadow
 */
const ShadowContainer = ({ style, ...props }) => {
  return <div style={{ ...containerStyle, ...style }} {...props} />
}

ShadowContainer.propTypes = {
  children: PropTypes.node.isRequired,
  style: PropTypes.object,
}

export default ShadowContainer
