import Link from 'next/link'
import PropTypes from 'prop-types'

// Server component: the page passes in the aggregation result.
export function TopPosts({ posts = [] }) {
  if (posts.length === 0) return null
  return (
    <section>
      <h2>Top Recipes</h2>
      <ol>
        {posts.map((post) => (
          <li key={post._id}>
            <Link href={`/posts/${post._id}`}>{post.title}</Link> (
            {post.likeCount} {post.likeCount === 1 ? 'like' : 'likes'})
          </li>
        ))}
      </ol>
    </section>
  )
}

TopPosts.propTypes = {
  posts: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      likeCount: PropTypes.number.isRequired,
    }),
  ),
}
