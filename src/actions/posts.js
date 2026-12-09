'use server'
// Server actions for recipes. 'use server' at the top of the file makes
// every exported function callable from a <form action={...}>, even from
// client components. They always run on the server, so they read the
// AUTH_TOKEN cookie themselves instead of trusting anything from the browser.
import { redirect } from 'next/navigation'
import { revalidateTag } from 'next/cache'
import { initDatabase } from '@/db/init'
import { getCurrentUserId } from '@/data/users'
import {
  createPost,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
} from '@/data/posts'
import { emitNewPost } from '@/lib/socket'

// FormData -> the shape the Post model expects.
function readPostForm(formData) {
  const title = formData.get('title')?.toString().trim() ?? ''
  const tags = (formData.get('tags') ?? '')
    .toString()
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
  let ingredients = []
  try {
    ingredients = JSON.parse(formData.get('ingredients') || '[]')
  } catch {
    ingredients = []
  }
  return {
    title,
    contents: formData.get('contents')?.toString() ?? '',
    tags,
    ingredients,
    imageUrl: formData.get('imageUrl')?.toString().trim() ?? '',
  }
}

// useFormState calls these as (previousState, formData) and shows the
// returned { error } in the form.
export async function createPostAction(prevState, formData) {
  const userId = getCurrentUserId()
  if (!userId) return { error: 'You need to be logged in to create recipes!' }
  const data = readPostForm(formData)
  if (!data.title) return { error: 'A recipe needs a title.' }

  let post
  try {
    await initDatabase()
    post = await createPost(userId, data)
  } catch (err) {
    return { error: err.message }
  }
  revalidateTag('posts')
  emitNewPost(post) // Milestone 3: tell every connected browser
  redirect(`/posts/${post._id}`) // outside try: redirect works by throwing
}

// Bound with the post id: updatePostAction.bind(null, postId)
export async function updatePostAction(postId, prevState, formData) {
  const userId = getCurrentUserId()
  if (!userId) return { error: 'You need to be logged in to edit recipes!' }
  const data = readPostForm(formData)
  if (!data.title) return { error: 'A recipe needs a title.' }

  try {
    await initDatabase()
    const post = await updatePost(userId, postId, data)
    if (!post) return { error: 'You can only edit your own recipes.' }
  } catch (err) {
    return { error: err.message }
  }
  revalidateTag('posts')
  redirect(`/posts/${postId}`)
}

export async function deletePostAction(postId) {
  const userId = getCurrentUserId()
  if (!userId) return
  await initDatabase()
  await deletePost(userId, postId)
  revalidateTag('posts')
  redirect('/')
}

// No redirect: revalidating re-renders the page the button is on.
export async function likePostAction(postId) {
  const userId = getCurrentUserId()
  if (!userId) return
  await initDatabase()
  await likePost(userId, postId)
  revalidateTag('posts')
}

export async function unlikePostAction(postId) {
  const userId = getCurrentUserId()
  if (!userId) return
  await initDatabase()
  await unlikePost(userId, postId)
  revalidateTag('posts')
}
