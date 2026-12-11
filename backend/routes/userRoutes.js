import express from "express";
import { getUsersForSidebar, updateProfile, getProfileUser,blockUser, unblockUser } from "../controllers/userController.js";
import { protectRoute } from "../middleware/authMiddleware.js";

const router = express.Router();


router.get("/", protectRoute, getUsersForSidebar);
router.put("/update", protectRoute, updateProfile);
router.get("/profile/:id", protectRoute, getProfileUser);

router.put("/block/:id", protectRoute, blockUser); 
router.put("/unblock/:id", protectRoute, unblockUser); 
export default router;