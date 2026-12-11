// @ts-nocheck
import Message from "../models/Message.js";
import User from "../models/User.js";
import { getReceiverSocketId, io } from "../lib/socket.js";

// 📨 1. إرسال رسالة جديدة
export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const receiverId = req.params.id;
    const senderId = req.user._id;

    // حفظ الرسالة مباشرة في الداتابيز
    const newMessage = await Message.create({ senderId, receiverId, text, image });

    // الرد الفوري للراسل بـ HTTP
    res.status(201).json(newMessage);

    // الرد الفوري للمستقبل عبر السوكت (الـ Real-time)
    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
};

// 📖 2. جلب رسايل شات معين
export const getMessages = async (req, res) => {
  try {
    const chatWith = req.params.id;
    const currentUser = req.user._id;

    // جلب الرسايل المتبادلة وترتيبها زمنياً من الأقدم للأحدث
    const messages = await Message.find({
      $or: [
        { senderId: currentUser, receiverId: chatWith },
        { senderId: chatWith, receiverId: currentUser }
      ]
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
};

// 👥 3. جلب المستخدمين للسايدبار
export const getUsersForSidebar = async (req, res) => {
  try {
    const currentUser = req.user._id;

    // جلب كل اليوزرز ما عدا اليوزر الحالي وبدون الباسورد
    const filteredUser = await User.find({ _id: { $ne: currentUser } }).select("-password");
    
    res.status(200).json({ filteredUser });
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
};  