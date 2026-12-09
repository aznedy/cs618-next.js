import { initDatabase } from '@/db/init'
import { getCurrentUserId } from '@/data/users'
import { saveImage, MAX_IMAGE_BYTES, ALLOWED_IMAGE_TYPES } from '@/data/images'

// Route handler: POST /api/v1/images with an "image" file field.
// The browser sends the httpOnly AUTH_TOKEN cookie automatically because
// this is the same origin, so no Authorization header is needed.
export async function POST(request) {
  const userId = getCurrentUserId()
  if (!userId) {
    return Response.json({ error: 'please log in first' }, { status: 401 })
  }
  const formData = await request.formData()
  const file = formData.get('image')
  if (!file || typeof file === 'string') {
    return Response.json(
      { error: 'send one jpeg, png, webp or gif in the "image" field' },
      { status: 400 },
    )
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return Response.json(
      { error: 'only jpeg, png, webp or gif images are allowed' },
      { status: 400 },
    )
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return Response.json({ error: 'image must be under 2 MB' }, { status: 413 })
  }
  await initDatabase()
  const image = await saveImage(userId, {
    buffer: Buffer.from(await file.arrayBuffer()),
    mimetype: file.type,
    size: file.size,
  })
  return Response.json({ url: `/api/v1/images/${image._id}` }, { status: 201 })
}
