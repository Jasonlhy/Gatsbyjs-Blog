import React from "react"
import { Link } from "gatsby"
import PropTypes from "prop-types"

const BlogListLink = ({ pagenumber, ...rest }) => {
  return pagenumber && pagenumber > 1 ? (
    <Link to={`/blogs/${pagenumber}`} {...rest} />
  ) : (
    <Link to={`/blogs`} {...rest} />
  )
}

BlogListLink.propTypes = {
  children: PropTypes.node,
  pagenumber: PropTypes.number.isRequired,
}

export default BlogListLink
