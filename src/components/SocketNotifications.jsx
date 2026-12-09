'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { io } from 'socket.io-client'

// Same event name as src/lib/socket.js. (That file is server-only, so the
// constant is repeated here instead of imported.)
const NEW_POST_EVENT = 'posts.new'

// Milestone 3: every visitor, logged in or not, gets a popup when someone
// adds a recipe. The socket is opened in useEffect because effects only run
// in the browser, never during the server render.
export function SocketNotifications() {
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    // No URL: connect to the same host and port that served the page,
    // which is our custom server (server.mjs).
    const socket = io()
    socket.on('connect', () => {
      console.log('connected to socket.io as', socket.id)
    })
    socket.on('connect_error', (err) => {
      console.error('socket.io connect error:', err)
    })
    socket.on(NEW_POST_EVENT, (post) => {
      setNotifications((list) => [...list, post])
    })
    return () => socket.disconnect() // cleanup on unmount (and StrictMode)
  }, [])

  const dismiss = (id) =>
    setNotifications((list) => list.filter((item) => item._id !== id))

  if (notifications.length === 0) return null

  return (
    <div className='toast-stack' role='status' aria-live='polite'>
      {notifications.map((post) => (
        <div className='toast' key={post._id}>
          <div>
            <strong>New recipe!</strong>
            <br />
            <Link href={`/posts/${post._id}`} onClick={() => dismiss(post._id)}>
              {post.title}
            </Link>
          </div>
          <button
            type='button'
            className='toast__close'
            aria-label='Dismiss notification'
            onClick={() => dismiss(post._id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
