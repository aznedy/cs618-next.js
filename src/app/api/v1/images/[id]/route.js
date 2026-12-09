import { initDatabase } from '@/db/init'
import { getImageById } from '@/data/images'

// Route handler: GET /api/v1/images/:id streams the stored image bytes.
export async function GET(request, { params }) {
  await initDatabase()
  const image = await getImageById(params.id)
  if (!image) return new Response(null, { status: 404 })
  return new Response(image.data, {
    headers: {
      'Content-Type': image.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
