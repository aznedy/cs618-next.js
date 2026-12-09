import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPostById } from '@/data/posts'
import { getCurrentUserId } from '@/data/users'
import { initDatabase } from '@/db/init'
import { deletePostAction } from '@/actions/posts'
import { FullPost } from '@/components/FullPost'
import { LikeButton } from '@/components/LikeButton'
import { ConfirmSubmitButton } from '@/components/ConfirmSubmitButton'

function truncate(str, max = 160) {
  if (!str || str.length <= max) return str
  return str.slice(0, max - 3) + '...'
}

// generateMetadata replaces React Helmet: Next.js puts these tags in the
// server-rendered <head>, where crawlers and link previews read them.
// getPostById is cached, so the page below doesn't query the database twice.
export async function generateMetadata({ params }) {
  await initDatabase()
  const post = await getPostById(params.id)
  if (!post) notFound()
  return {
    title: post.title,
    description: truncate(post.contents),
    openGraph: {
      type: 'article',
      title: post.title,
      publishedTime: post.createdAt,
      modifiedTime: post.updatedAt,
      authors: post.author?.username ? [post.author.username] : [],
      tags: post.tags ?? [],
    },
  }
}

export default async function ViewPostPage({ params }) {
  await initDatabase()
  const post = await getPostById(params.id)
  if (!post) notFound()

  // Showing the buttons is a convenience. The server actions check
  // ownership again before changing anything.
  const userId = getCurrentUserId()
  const isOwner = Boolean(userId && post.author?._id === userId)
  const liked = Boolean(userId && post.likes?.includes(userId))

  return (
    <div>
      <Link href='/'>Back to main page</Link>
      <hr />
      <h1>Recipe</h1>
      <FullPost
        title={post.title}
        contents={post.contents}
        author={post.author}
        imageUrl={post.imageUrl}
        ingredients={post.ingredients}
        tags={post.tags}
      />
      <LikeButton
        postId={post._id}
        likeCount={post.likeCount ?? 0}
        liked={liked}
        loggedIn={Boolean(userId)}
      />
      {isOwner && (
        <div className='owner-actions'>
          <Link className='button-link' href={`/posts/${post._id}/edit`}>
            Edit recipe
          </Link>
          <form action={deletePostAction.bind(null, post._id)}>
            <ConfirmSubmitButton
              className='button-danger'
              label='Delete recipe'
              pendingLabel='Deleting...'
              confirmText='Delete this recipe? This cannot be undone.'
            />
          </form>
        </div>
      )}
    </div>
  )
}
