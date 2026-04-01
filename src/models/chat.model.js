import mongoose from 'mongoose'

const chatSchema = new mongoose.Schema({
  type: { type: String, enum: ['private', 'group'], required: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now },
  lastMessage: {
    text: String,
    sentAt: Date
  },
  groupInfo: {
    name: String,
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    avatarUrl: String
  }
});

export default mongoose.model('Chat', chatSchema);
