import express from 'express'
import { authMiddleware } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';
import { getAllUsers, updateProfile } from '../controllers/user.controller.js';
const router = express.Router();



router.put('/update-profile',authMiddleware, upload.single('profilePic'),updateProfile)
router.get('/get-all',authMiddleware, getAllUsers)



export default router