import express from 'express'
import  { getMessagesBetweenUsers, sendMessage }  from '../controllers/message.controller.js'
import { authMiddleware } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';
const router = express.Router();



router.get('/:id', authMiddleware, getMessagesBetweenUsers); //this id represents the recepient id
router.post('/send-message', authMiddleware, sendMessage);




export default router