import PropTypes from 'prop-types'
import { Post } from './Post.jsx'

export function PostList({ posts = [] }) {
  return (
    <div className='post-list'>
      {posts.map((post) => (
        <Post
          key={post._id}
          _id={post._id}
          title={post.title}
          author={post.author}
          imageUrl={post.imageUrl}
          likeCount={post.likeCount}
        />
      ))}
    </div>
  )
}

PostList.propTypes = {
  posts: PropTypes.arrayOf(PropTypes.shape(Post.propTypes)).isRequired,
}
