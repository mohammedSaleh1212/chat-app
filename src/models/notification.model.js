import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { type: String, enum: ['message', 'mention', 'system'] },
  chatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat' },
  messageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  seen: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Notification', notificationSchema);
