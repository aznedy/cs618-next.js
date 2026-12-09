import { cookies } from 'next/headers'
import { createPostAction } from '@/actions/posts'
import { CreatePost } from '@/components/CreatePost'

export const metadata = { title: 'Add a recipe' }

export default function CreatePostPage() {
  const token = cookies().get('AUTH_TOKEN')
  if (!token?.value) {
    return <strong>You need to be logged in to create recipes!</strong>
  }
  return <CreatePost createPostAction={createPostAction} />
}
