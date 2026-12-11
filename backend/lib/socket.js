// @ts-nocheck
import { Server } from "socket.io";
import http from "http";
import express from "express";
import Message from "../models/Message.js"; 

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", process.env.FRONTEND_URL],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

const userSocketMap = {};

export const getReceiverSocketId = (receiverId) => userSocketMap[receiverId];

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;

  // 1. حفظ الـ Mapping لما يوزر يفتح الأبلكيشن
  if (userId && userId !== "undefined") {
    userSocketMap[userId] = socket.id;
    console.log(`user connected ${userId}`);
  }

  // 2. توزيع قائمة اليوزرز الأونلاين للكل
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  // 3. Handle typing events
  socket.on("typing", ({ receiverId }) => {
    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userTyping", {
        senderId: userId,
        typing: true,
      });
    }
  });

  // 4. Handle stop typing events
  socket.on("stopTyping", ({ receiverId }) => {
    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userTyping", {
        senderId: userId,
        typing: false,
      });
    }
  });

  // 5. ميزة الـ Seen الحية
  socket.on("markAsSeen", async ({ senderId, receiverId }) => {
    try {
      await Message.updateMany(
        { senderId: senderId, receiverId: receiverId, seen: false },
        { $set: { seen: true } },
      );

      const senderSocketId = getReceiverSocketId(senderId);
      if (senderSocketId) {
        io.to(senderSocketId).emit("messagesSeen", { receiverId });
      }
    } catch (error) {
      console.error("Error in markAsSeen socket event:", error);
    }
  });
  
  // 🎯 6. إشارة الحظر اللايف (تم تصحيح اسم الدالة)
  socket.on("blockUserAction", ({ blockedBy, targetUserId }) => {
    const targetSocketId = getReceiverSocketId(targetUserId); // ✅ تم التصحيح لـ getReceiverSocketId
    if (targetSocketId) {
      io.to(targetSocketId).emit("userBlockedYou", { blockedBy });
    }
  });

  // 🎯 7. إشارة فك الحظر اللايف
  socket.on("unblockUserAction", ({ unblockedBy, targetUserId }) => {
    const targetSocketId = getReceiverSocketId(targetUserId); // ✅ تم التصحيح لـ getReceiverSocketId
    if (targetSocketId) {
      io.to(targetSocketId).emit("userUnblockedYou", { unblockedBy });
    }
  });

  // 8. Handle disconnect events
  socket.on("disconnect", () => {
    if (userId) delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
    console.log(`user disconnected ${userId}`);
  });
});

export { app, server, io };