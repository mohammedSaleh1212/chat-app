import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
  chatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat', required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: String,
  attachments: [{
    type: {
      type: String,
      enum: ['image', 'file', 'video']
    },
    url: String,
    filename: String
  }],
  sentAt: { type: Date, default: Date.now },
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['sent', 'delivered', 'read', 'failed'], default: 'sent' }
});

export default mongoose.model('Message', messageSchema);
