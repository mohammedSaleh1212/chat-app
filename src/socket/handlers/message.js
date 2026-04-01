import Message from '../../models/message.model.js' // adjust path as needed

export const setupMessageHandlers = (io, socket, senderId) => {
  socket.on('message:send', async ({ recipientId, text }) => {
    if (!recipientId || !text) return

    // ✅ Save to DB
    const newMessage = await Message.create({
      senderId,
      recipientId,
      text,
      timestamp: Date.now(),
    })

    // ✅ Emit to recipient if online
    const recipientSocketId = getSocketId(recipientId)
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('message:incoming', {
        ...newMessage.toObject(),
        senderId: { id: senderId }, // match frontend shape
      })
    }

    // ✅ Optionally emit to sender for confirmation
    socket.emit('message:sent', newMessage)
  })
}

// Helper to get socket ID from userId
const onlineUsers = new Map() // You can import this from shared state
const getSocketId = (userId) => onlineUsers.get(userId)
