import User from "../models/User.js";

export const getUsersForSidebar = async (req, res) => {
  try {
    const currentUser = req.user._id;
    const filteredUser = await User.find({ _id: { $ne: currentUser } }).select(
      "-password",
    );
    res.status(200).json({ filteredUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { username, email, phone } = req.body;
    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (email && email !== user.email) {
      const emailExist = await User.findOne({ email });
      if (emailExist) {
        return res
          .status(400)
          .json({ success: false, message: "Email already in use" });
      }
      user.email = email;
    }
    if (phone && phone !== user.phone) {
      const phoneExist = await User.findOne({ phone });
      if (phoneExist) {
        return res
          .status(400)
          .json({ success: false, message: "Phone number already in use" });
      }
      user.phone = phone;
    }

    user.username = username || user.username;
    await user.save();
    res
      .status(200)
      .json({ success: true, message: "Profile updated successfully", user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

export const getProfileUser = async (req, res) => {
  try {
    const targetUser = req.params.id;
    const user = await User.findById(targetUser).select("-password").lean();
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 🚫 دالة حظر مستخدم (Block User)
export const blockUser = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const targetUserId = req.params.id;

    if (currentUserId.toString() === targetUserId.toString()) {
      return res.status(400).json({ success: false, message: "You cannot block yourself" });
    }

    // 🎯 تم التصحيح هنا: استبدلنا userId بـ currentUserId
    const updatedUser = await User.findByIdAndUpdate(
      currentUserId,
      { $addToSet: { blockedUsers: targetUserId } },
      { new: true } // يرجع اليوزر بعد التعديل مباشرة
    ).select("-password");

    res.status(200).json({ success: true, message: "User blocked successfully", user: updatedUser });
  } catch (error) {
    console.error("Error in blockUser:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ✅ دالة فك الحظر (Unblock User)
export const unblockUser = async (req, res) => {
  try {
    const currentUserId = req.user._id; // توحيد المسمى للامان
    const targetUserId = req.params.id;

    // 🎯 أضفنا { new: true } هنا كمان عشان نرجع الـ user الجديد للفرونت إند يحدث الـ state
    const updatedUser = await User.findByIdAndUpdate(
      currentUserId,
      { $pull: { blockedUsers: targetUserId } },
      { new: true }
    ).select("-password");

    res.status(200).json({ success: true, message: "User unblocked successfully", user: updatedUser });
  } catch (error) {
    console.error("Error in unblockUser:", error.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};