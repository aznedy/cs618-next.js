import 'server-only'
import mongoose from 'mongoose'
import { Image } from '@/db/models'

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024 // 2 MB
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]

export async function saveImage(userId, { buffer, mimetype, size }) {
  const image = new Image({
    owner: userId,
    contentType: mimetype,
    size,
    data: buffer,
  })
  return await image.save()
}

export async function getImageById(imageId) {
  if (!mongoose.isValidObjectId(imageId)) return null
  return await Image.findById(imageId)
}
