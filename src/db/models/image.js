import 'server-only'
import mongoose, { Schema } from 'mongoose'

// Uploaded images live in MongoDB, not on disk, so they survive redeploys
// (same reasoning as the main branch's Cloud Run setup).
const imageSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'user', required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true },
)

export const Image =
  mongoose.models.image ?? mongoose.model('image', imageSchema)
