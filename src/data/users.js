import 'server-only'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { unstable_cache as cache } from 'next/cache'
import { User } from '@/db/models'

export async function createUser({ username, password }) {
  if (!username || !password) {
    throw new Error('username and password are required!')
  }
  const hashedPassword = await bcrypt.hash(password, 10)
  const user = new User({ username, password: hashedPassword })
  try {
    return await user.save()
  } catch (err) {
    // 11000 = MongoDB duplicate key, from the unique index on username
    if (err.code === 11000) throw new Error('that username is already taken!')
    throw err
  }
}

export async function loginUser({ username, password }) {
  const user = await User.findOne({ username })
  if (!user) {
    throw new Error('invalid username!')
  }
  const isPasswordCorrect = await bcrypt.compare(password, user.password)
  if (!isPasswordCorrect) {
    throw new Error('invalid password!')
  }
  const token = jwt.sign({ sub: user._id }, process.env.JWT_SECRET, {
    expiresIn: '24h',
  })
  return token
}

export const getUserInfoById = cache(
  async function getUserInfoById(userId) {
    const user = await User.findById(userId)
    if (!user) return null
    return { username: user.username }
  },
  ['users', 'getUserInfoById'],
)

// An expired or tampered token counts as logged out instead of crashing the page.
export function getUserIdByToken(token) {
  if (!token) return null
  try {
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET)
    return decodedToken.sub
  } catch {
    return null
  }
}

export async function getUserInfoByToken(token) {
  const userId = getUserIdByToken(token)
  if (!userId) return null
  return await getUserInfoById(userId)
}

// Reads the AUTH_TOKEN cookie of the current request. Works in server
// components, server actions and route handlers.
export function getCurrentUserId() {
  return getUserIdByToken(cookies().get('AUTH_TOKEN')?.value)
}
