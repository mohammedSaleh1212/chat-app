import express from 'express'
import  { checkAuth, login, logout, signup, updateProfile }  from '../controllers/auth.controller.js'
import { authMiddleware } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';
const router = express.Router();



router.post('/signup', signup);
router.post('/login', login);
router.post('/logout',authMiddleware, logout);
router.put('/update-profile',authMiddleware, upload.single('profilePic'),updateProfile)
router.get('/check-auth',authMiddleware, checkAuth)



export default router