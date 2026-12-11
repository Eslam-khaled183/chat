import express from 'express';
const router = express.Router();
import { getMessages, sendMessage, getUsersForSidebar } from '../controllers/messageController.js';
import { protectRoute } from '../middleware/authMiddleware.js';

//get users for sidebar
router.get('/users', protectRoute, getUsersForSidebar);//const path write first
//get messages between current user and chat with user
router.get('/:id', protectRoute, getMessages);
//send message to chat with user
router.post('/send/:id', protectRoute, sendMessage);



export default router;