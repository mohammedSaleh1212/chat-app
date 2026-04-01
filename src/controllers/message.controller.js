import Chat from '../models/chat.model.js';
import Message from '../models/message.model.js';
import { getRecieverSocketId } from '../socket/index.js';
import { io } from '../socket/index.js'


export const sendMessage = async (req, res) => {
  const senderId = req.user.id;
  const { recipientId, text, attachments } = req.body;

  try {
    // 1. Check for existing private chat between sender and recipient
    let chat = await Chat.findOne({
      type: 'private',
      participants: { $all: [senderId, recipientId], $size: 2 }
    });

    // 2. If no chat exists, create one
    if (!chat) {
      chat = await Chat.create({
        type: 'private',
        participants: [senderId, recipientId]
      });
    }

    // 3. Create the message
    const message = await Message.create({
      chatId: chat._id,
      senderId,
      text,
      attachments,
      status: 'sent'
    });

    // 4. Update chat's lastMessage field
    await Chat.findByIdAndUpdate(chat._id, {
      lastMessage: {
        text: text || (attachments?.[0]?.filename || 'Attachment'),
        sentAt: message.sentAt
      }
    });

    // 5. Return the populated and normalized message
    const populatedMessage = await Message.findById(message._id)
      .populate('senderId', 'username profilePic')
      .lean();

    const normalizedMessage = {
      id: populatedMessage._id.toString(),
      chatId: populatedMessage.chatId,
      text: populatedMessage.text,
      attachments: populatedMessage.attachments || [],
      readBy: populatedMessage.readBy || [],
      status: populatedMessage.status,
      sentAt: populatedMessage.sentAt,
      senderId: {
        id: populatedMessage.senderId._id.toString(),
        username: populatedMessage.senderId.username,
        profilePic: populatedMessage.senderId.profilePic
      }
    };

    const recipientSocketId = getRecieverSocketId(recipientId)
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('message:incoming', normalizedMessage)
    }

    res.status(201).json({ message: normalizedMessage });
  } catch (err) {
    console.log('Message send error:' + err);
    res.status(500).json({ error: 'Failed to send message' });
  }
};



export const getMessagesBetweenUsers = async (req, res) => {
  const myId = req.user.id;
  const otherUserId = req.params.id;

  try {
    // 1. Find the private chat with exactly these two participants
    const chat = await Chat.findOne({
      type: 'private',
      participants: { $all: [myId, otherUserId], $size: 2 }
    });

    // 2. If no chat exists, notify frontend
    if (!chat) {
      return res.status(200).json({
        chat: null,
        messages: [],
        info: 'No chat exists yet between these users'
      });
    }

    // 3. Fetch messages for that chat
    const messages = await Message.find({ chatId: chat._id })
      .sort({ sentAt: 1 })
      .populate('senderId', 'username profilePic')
      .lean();

    const normalizedMessages = messages.map(msg => ({
      id: msg._id.toString(),
      chatId: msg.chatId,
      text: msg.text,
      attachments: msg.attachments,
      status: msg.status,
      sentAt: msg.sentAt,
      readBy: msg.readBy,
      senderId: {
        id: msg.senderId._id.toString(),
        username: msg.senderId.username,
        profilePic: msg.senderId.profilePic
      }
    }));

    res.status(200).json({ chat, messages: normalizedMessages });
  } catch (err) {
    console.log(`error getting messages ${err.message}`);
    res.status(500).json({ error: 'Failed to retrieve messages' });
  }
};

