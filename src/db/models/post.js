import 'server-only'
import mongoose, { Schema } from 'mongoose'

// One ingredient row, embedded in the post (not its own collection).
// Same shape as the main branch: { name, quantity: { amount }, unit }
const ingredientSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    quantity: {
      amount: { type: Number, min: 0 },
    },
    unit: { type: String, trim: true, maxlength: 30, default: null },
  },
  { _id: false },
)

// Either an http(s) link or an image uploaded to /api/v1/images
function validateImageUrl(value) {
  if (value === undefined || value === null || value === '') return true
  return (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('/api/v1/images/')
  )
}

const postSchema = new Schema(
  {
    title: { type: String, required: true },
    author: { type: Schema.Types.ObjectId, ref: 'user', required: true },
    contents: String,
    tags: [String],
    ingredients: {
      type: [ingredientSchema],
      validate: {
        validator: (list) => list.length <= 50,
        message: 'a recipe can have at most 50 ingredients',
      },
    },
    imageUrl: {
      type: String,
      trim: true,
      validate: {
        validator: validateImageUrl,
        message: 'imageUrl must be an http(s) URL or an uploaded image path',
      },
    },
    likes: [{ type: Schema.Types.ObjectId, ref: 'user' }],
    likeCount: { type: Number, default: 0, min: 0, index: true },
  },
  { timestamps: true },
)

export const Post = mongoose.models.post ?? mongoose.model('post', postSchema)
