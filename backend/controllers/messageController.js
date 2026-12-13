// @ts-nocheck
import Message from "../models/Message.js";
import User from "../models/User.js";
import { getReceiverSocketId, io } from "../lib/socket.js";

//  send a message
export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const receiverId = req.params.id;
    const senderId = req.user._id;

    // save the message to the database
    const newMessage = await Message.create({ senderId, receiverId, text, image });

    res.status(201).json(newMessage);

    // emit the message to the receiver if they are connected
    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
};

// 2. get messages between two users
export const getMessages = async (req, res) => {
  try {
    const chatWith = req.params.id;
    const currentUser = req.user._id;

    // get messages where the current user is either the sender or receiver and the other user is the opposite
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

// 3. get all users to display in the sidebar (excluding the current user)
export const getUsersForSidebar = async (req, res) => {
  try {
    const currentUser = req.user._id;

    // find all users except the current user and exclude their passwords from the response
    const filteredUser = await User.find({ _id: { $ne: currentUser } }).select("-password");
    
    res.status(200).json({ filteredUser });
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
};  