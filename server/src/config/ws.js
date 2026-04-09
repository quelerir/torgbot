import { Server } from 'socket.io'
import { config } from './env.js'

let io = null

export function initWebSocket(server) {
  io = new Server(server, {
    cors: {
      origin: config.cors.origin,
      credentials: true,
    },
  })

  io.on('connection', (socket) => {
    console.log('WebSocket client connected:', socket.id)

    socket.on('disconnect', () => {
      console.log('WebSocket client disconnected:', socket.id)
    })

    socket.on('join-room', (userId) => {
      socket.join(`user-${userId}`)
    })
  })

  return io
}

export function getIO() {
  if (!io) {
    throw new Error('WebSocket not initialized')
  }
  return io
}

export function emitToUser(userId, event, data) {
  if (!io) return
  io.to(`user-${userId}`).emit(event, data)
}

export function broadcast(event, data) {
  if (!io) return
  io.emit(event, data)
}
