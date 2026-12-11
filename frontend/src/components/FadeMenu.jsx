// @ts-nocheck
import * as React from "react";
import Menu from "@mui/material/Menu";  
import MenuItem from "@mui/material/MenuItem";
import { IconButton } from "@mui/material";
import { MoreVertSharp } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import API from "../api/axios"; // 🎯 استيراد الأكسيوس للباك إند

export default function FadeMenu({ onFirstMessage, currentUser, chatWith, isBlockedByMe, setIsBlockedByMe, socket }) {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleBlockUser = async () => {
    try {
      const response = await API.put(`/users/block/${chatWith._id}`);
      if (response.data.success) {
        alert("تم حظر المستخدم بنجاح 🚫");
        if (setIsBlockedByMe) setIsBlockedByMe(true); 

        if (socket) {
          socket.emit("blockUserAction", { 
            blockedBy: currentUser._id, // أنت اللي عملت بلوك
            targetUserId: chatWith._id   // الشخص اللي اتعمله بلوك (هو)
          });
        }
      }
    } catch (error) {
      console.error("Error blocking user:", error);
    } finally {
      handleClose();
    }
  };

  const handleUnblock = async () => {
    try {
      const response = await API.put(`/users/unblock/${chatWith._id}`);
      if (response.data.success) {
        alert("تم إلغاء الحظر بنجاح ✅");
        if (setIsBlockedByMe) setIsBlockedByMe(false);

        // 🎯 التعديل الجديد هنا: إرسال إشارة فك الحظر لايف للسيرفر عشان يفتح عنده الصندوق فوراً
        if (socket) {
          socket.emit("unblockUserAction", { 
            unblockedBy: currentUser._id, // أنت اللي فكيت البلوك
            targetUserId: chatWith._id    // الشخص اللي اتفك من عليه البلوك (هو)
          });
        }
      }
    } catch (error) {
      console.error("Error unblocking user:", error);
    } finally {
      handleClose();
    }
  };

  return (
    <div>
      <IconButton onClick={handleClick}><MoreVertSharp /></IconButton>
      <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
        
        {/* الـ _id بتاع الشخص اللي بنكلمه في الرابط */}
        <MenuItem onClick={() => { handleClose(); navigate(`/profile/${chatWith?._id}`); }}>
          Profile
        </MenuItem>
        
        <MenuItem onClick={() => { onFirstMessage(); handleClose(); }}>
          First Message
        </MenuItem>
        
        <MenuItem 
          onClick={isBlockedByMe ? handleUnblock : handleBlockUser} 
          sx={{ color: isBlockedByMe ? "green" : "red" }}
        >
          {isBlockedByMe ? "Unblock User" : "Block User"}
        </MenuItem>
      </Menu>
    </div>
  );
}