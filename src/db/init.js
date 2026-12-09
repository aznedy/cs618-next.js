import 'server-only'
import mongoose from 'mongoose'

export async function initDatabase() {
  // Reuse the open connection. Every page and action calls this.
  if (mongoose.connection.readyState === 1) return mongoose.connection
  return await mongoose.connect(process.env.DATABASE_URL)
}
