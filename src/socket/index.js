
import { Server } from 'socket.io'
import http from 'http'
import express from 'express'
import { User } from '../models/user.model.js'

const app = express()
const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173'],
  },
})
//used to store online users
const userSocketMap = {} 

// a function that will give us the socket id for a user
export function getRecieverSocketId(userId){
  return userSocketMap[userId]

}
io.on('connection', (socket) => {
  console.log('user connected', socket.id)
  const userId = socket.handshake.query.userId
  if (userId) userSocketMap[userId] = socket.id
  io.emit('getOnlineUsers', Object.keys(userSocketMap))


  socket.on('disconnect', async() => {
    console.log('user disconnected', socket.id)
    delete userSocketMap[userId]
    io.emit('getOnlineUsers', Object.keys(userSocketMap))
    // ✅ Save last seen to DB
    await User.findByIdAndUpdate(userId, {
      lastSeen: new Date()
    })


  })
})

export {
  io,
  app,
  server
}