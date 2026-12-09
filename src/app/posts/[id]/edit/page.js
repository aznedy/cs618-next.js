import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPostById } from '@/data/posts'
import { getCurrentUserId } from '@/data/users'
import { initDatabase } from '@/db/init'
import { updatePostAction } from '@/actions/posts'
import { PostForm } from '@/components/PostForm'

export const metadata = { title: 'Edit recipe' }

// Its own route (/posts/:id/edit) instead of an isEditing toggle, so the
// server can check ownership before the form is ever sent to the browser.
export default async function EditPostPage({ params }) {
  await initDatabase()
  const post = await getPostById(params.id)
  if (!post) notFound()
  const userId = getCurrentUserId()
  if (!userId || post.author?._id !== userId) {
    return <strong>You can only edit your own recipes!</strong>
  }
  return (
    <div>
      <h2>Edit recipe</h2>
      <PostForm
        idPrefix='edit'
        action={updatePostAction.bind(null, post._id)}
        initialPost={post}
        submitLabel='Save changes'
        pendingLabel='Saving...'
      />
      <p>
        <Link href={`/posts/${post._id}`}>Cancel</Link>
      </p>
    </div>
  )
}
