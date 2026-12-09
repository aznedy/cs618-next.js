import Link from 'next/link'
import PropTypes from 'prop-types'
import { likePostAction, unlikePostAction } from '@/actions/posts'
import { SubmitButton } from './SubmitButton.jsx'

// Server component: a plain form whose action is a server action bound to
// this post. After it runs, revalidateTag re-renders the page with the new count.
export function LikeButton({ postId, likeCount = 0, liked = false, loggedIn }) {
  const countText = `${likeCount} ${likeCount === 1 ? 'like' : 'likes'}`

  if (!loggedIn) {
    return (
      <p>
        {countText}. <Link href='/login'>Log in</Link> to like this recipe.
      </p>
    )
  }

  const action = (liked ? unlikePostAction : likePostAction).bind(null, postId)
  return (
    <form action={action} className='like-form'>
      <SubmitButton label={liked ? 'Unlike' : 'Like'} pendingLabel='...' />{' '}
      {countText}
    </form>
  )
}

LikeButton.propTypes = {
  postId: PropTypes.string.isRequired,
  likeCount: PropTypes.number,
  liked: PropTypes.bool,
  loggedIn: PropTypes.bool,
}
