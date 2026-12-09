/* eslint-disable @next/next/no-img-element -- images can come from any URL */
import PropTypes from 'prop-types'
import Link from 'next/link'
import { User } from './User.jsx'

// A recipe card in the list. Server component (no 'use client'), so it
// renders to HTML on the server and sends no JavaScript to the browser.
export function Post({ _id, title, author, imageUrl, likeCount }) {
  return (
    <article className='recipe-card'>
      {imageUrl && (
        <img className='recipe-card__image' src={imageUrl} alt={title} />
      )}
      <h3 className='recipe-card__title'>
        <Link href={`/posts/${_id}`}>{title}</Link>
      </h3>
      {author?.username && (
        <em className='recipe-card__meta'>
          Written by <User username={author.username} />
        </em>
      )}
      <div className='recipe-card__meta'>
        {likeCount ?? 0} {likeCount === 1 ? 'like' : 'likes'}
      </div>
    </article>
  )
}

Post.propTypes = {
  _id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  author: PropTypes.shape({ username: PropTypes.string }),
  imageUrl: PropTypes.string,
  likeCount: PropTypes.number,
}
