import { User } from '../models/user.model.js'
import _ from 'lodash'
import mongoose from 'mongoose';
import Message from '../models/message.model.js';

export const updateProfile = async (req, res) => {
    try {
        const imagePath = req.file ? `/uploads/profilePics/${req.file.filename}` : null;
        if (!imagePath) return res.status(400).send('No image provided')
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { profilePic: imagePath },
            { new: true }
        ).select('-passwordHash');

        res.json({ message: 'Profile updated', user: updatedUser });
    } catch (err) {
        console.error('Update error:', err.message);
        res.status(500).json({ message: 'Internal server error' });
    }
}


//TODO: read about aggregation on mongo


export const getAllUsers = async (req, res) => {
  try {
    const currentUserId = new mongoose.Types.ObjectId(req.user.id);

    // Step 1: Get all users except the current one
    const users = await User.aggregate([
      {
        $match: { _id: { $ne: currentUserId } }
      },
      {
        $lookup: {
          from: 'chats',
          let: { userId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$type', 'private'] },
                    { $in: [currentUserId, '$participants'] },
                    { $in: ['$$userId', '$participants'] }
                  ]
                }
              }
            },
            { $sort: { 'lastMessage.sentAt': -1 } },
            { $limit: 1 },
            { $project: { _id: 1, lastMessage: 1 } }
          ],
          as: 'chat'
        }
      },
      {
        $addFields: {
          chatId: { $arrayElemAt: ['$chat._id', 0] },
          lastMessage: { $arrayElemAt: ['$chat.lastMessage', 0] },
          id: '$_id'
        }
      },
      {
        $project: {
          _id: 0,
          id: 1,
          username: 1,
          email: 1,
          status: 1,
          lastSeen: 1,
          createdAt: 1,
          updatedAt: 1,
          profilePic: 1,
          lastMessage: 1,
          chatId: 1
        }
      }
    ]);

    // Step 2: Add unreadCount per user
    const enrichedUsers = await Promise.all(
      users.map(async user => {
        let unreadCount = 0;

        if (user.chatId) {
          unreadCount = await Message.countDocuments({
            chatId: user.chatId,
            senderId: { $ne: currentUserId },
            readBy: { $ne: currentUserId }
          });
        }

        return {
          ...user,
          unreadCount
        };
      })
    );

    res.status(200).json(enrichedUsers);
  } catch (err) {
    console.error('failed',err.message);
    res.status(500).json({ error: 'Failed to fetch users with last messages and unread counts' });
  }
};

