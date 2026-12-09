import 'server-only'
import mongoose from 'mongoose'
import { unstable_cache as cache } from 'next/cache'
import { Post, User } from '@/db/models'

// Server components may only hand plain JSON to client components, so turn
// ObjectIds into strings and Dates into ISO strings before returning.
const toPlain = (value) => JSON.parse(JSON.stringify(value))

export const SORTABLE_FIELDS = ['createdAt', 'updatedAt', 'likeCount', 'title']

export async function createPost(
  userId,
  { title, contents, tags, ingredients, imageUrl },
) {
  const post = new Post({
    author: userId,
    title,
    contents,
    tags,
    ingredients,
    imageUrl,
  })
  return toPlain(await post.save())
}

// Every read is cached under the 'posts' tag. Each mutation calls
// revalidateTag('posts'), which throws these cached results away.
export const listPosts = cache(
  async function listPosts({ author, tag, sortBy, sortOrder } = {}) {
    const query = {}
    if (author) {
      const user = await User.findOne({ username: author })
      if (!user) return []
      query.author = user._id
    }
    if (tag) query.tags = tag
    const field = SORTABLE_FIELDS.includes(sortBy) ? sortBy : 'createdAt'
    const order = sortOrder === 'ascending' ? 1 : -1
    // Newest first breaks ties, so posts with equal like counts stay stable.
    const sort = { [field]: order }
    if (field !== 'createdAt') sort.createdAt = -1
    const posts = await Post.find(query)
      .sort(sort)
      .populate('author', 'username')
      .lean()
    return toPlain(posts)
  },
  ['posts', 'listPosts'],
  { tags: ['posts'] },
)

export async function listAllPosts() {
  return await listPosts({})
}

export const getPostById = cache(
  async function getPostById(postId) {
    if (!mongoose.isValidObjectId(postId)) return null
    const post = await Post.findById(postId)
      .populate('author', 'username')
      .lean()
    return post ? toPlain(post) : null
  },
  ['posts', 'getPostById'],
  { tags: ['posts'] },
)

// Returns null when the post doesn't exist or isn't owned by userId.
export async function updatePost(
  userId,
  postId,
  { title, contents, tags, ingredients, imageUrl },
) {
  if (!mongoose.isValidObjectId(postId)) return null
  const post = await Post.findOneAndUpdate(
    { _id: postId, author: userId },
    { $set: { title, contents, tags, ingredients, imageUrl } },
    { returnDocument: 'after', runValidators: true },
  ).lean()
  return post ? toPlain(post) : null
}

export async function deletePost(userId, postId) {
  if (!mongoose.isValidObjectId(postId)) return { deletedCount: 0 }
  return await Post.deleteOne({ _id: postId, author: userId })
}

// Likes (Milestone 2). The filter only matches when the user hasn't liked
// the post yet, so a double click can't count twice (idempotent).
export async function likePost(userId, postId) {
  if (!mongoose.isValidObjectId(postId)) return
  await Post.updateOne(
    { _id: postId, likes: { $ne: userId } },
    { $push: { likes: userId }, $inc: { likeCount: 1 } },
    { timestamps: false }, // a like is not an edit, keep updatedAt
  )
}

export async function unlikePost(userId, postId) {
  if (!mongoose.isValidObjectId(postId)) return
  await Post.updateOne(
    { _id: postId, likes: userId },
    { $pull: { likes: userId }, $inc: { likeCount: -1 } },
    { timestamps: false },
  )
}

// Aggregation: count likes from the array itself (the source of truth)
// and return the most liked posts.
export const getTopPosts = cache(
  async function getTopPosts({ limit = 5 } = {}) {
    const posts = await Post.aggregate([
      {
        $project: {
          title: 1,
          createdAt: 1,
          likeCount: { $size: { $ifNull: ['$likes', []] } },
        },
      },
      { $match: { likeCount: { $gt: 0 } } },
      { $sort: { likeCount: -1, createdAt: -1 } },
      { $limit: Math.min(Math.max(Number(limit) || 5, 1), 20) },
    ])
    return toPlain(posts)
  },
  ['posts', 'getTopPosts'],
  { tags: ['posts'] },
)
