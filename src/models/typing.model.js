import mongoose from "mongoose";

const typingSchema = new mongoose.Schema({
  chatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isTyping: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.model('TypingStatus', typingSchema) 
