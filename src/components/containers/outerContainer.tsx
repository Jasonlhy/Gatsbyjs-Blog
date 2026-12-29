import React from "react"
import PropTypes from "prop-types"

const containerStyle = {
  marginLeft: 0,
  marginRight: 0,
}

/**
 * Outer Container aligned with the main layout grid
 * Pass the props directly to div container
 */
const OuterContainer = props => {
  return <div style={containerStyle} {...props} />
}

OuterContainer.propTypes = {
  children: PropTypes.node.isRequired,
}

export default OuterContainer
