import 'server-only'

// Event name shared by the server (here) and the client (SocketNotifications).
export const NEW_POST_EVENT = 'posts.new'

// Broadcast a newly created post to every connected browser, logged in or not.
export function emitNewPost(post) {
  const io = globalThis.socketIo
  if (!io) {
    console.warn('socket.io is not running. Start the app with `npm run dev`.')
    return
  }
  io.emit(NEW_POST_EVENT, { _id: String(post._id), title: post.title })
}
