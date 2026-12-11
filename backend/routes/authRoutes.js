import express from "express";
import { register, login, updateProfile,getMe } from "../controllers/authController.js";
import { protectRoute } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.put("/update", protectRoute, updateProfile);
router.get("/me", protectRoute, getMe);

export default router;