// Custom server: one Node http server that serves BOTH the Next.js app and
// Socket.IO. Next.js route handlers answer a request and finish, so they
// can't keep the long-lived connection Socket.IO needs. This mirrors the
// book's chapter 13 setup (createServer + new Server(server)), with Next's
// request handler in the place where Express used to be.
import { createServer } from 'node:http'
import { Server } from 'socket.io'

const dev = !process.argv.includes('--production')
// Set NODE_ENV before Next loads, so `npm start` runs the production build.
process.env.NODE_ENV ??= dev ? 'development' : 'production'
const port = Number(process.env.PORT ?? 3000)

const { default: next } = await import('next')
const app = next({ dev, port })
const handle = app.getRequestHandler()
await app.prepare()

const server = createServer((req, res) => handle(req, res))
const io = new Server(server)

// Server actions run in this same Node process, so they can reach the io
// instance through globalThis (see src/lib/socket.js).
globalThis.socketIo = io

io.on('connection', (socket) => {
  console.log('socket.io user connected:', socket.id)
  socket.on('disconnect', () => {
    console.log('socket.io user disconnected:', socket.id)
  })
})

server.listen(port, () => {
  console.log(
    `> Ready on http://localhost:${port} (${dev ? 'dev' : 'production'})`,
  )
})
