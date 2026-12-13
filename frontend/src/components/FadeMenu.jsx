// @ts-nocheck
import { MoreVertSharp } from "@mui/icons-material";
import { IconButton } from "@mui/material";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import * as React from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios"; 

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
        if (setIsBlockedByMe) setIsBlockedByMe(true); 

        if (socket) {
          socket.emit("blockUserAction", { 
            blockedBy: currentUser._id, // you blocked the user
            targetUserId: chatWith._id   // the user you blocked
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
      if (response.data.success) {alert("تم إلغاء الحظر بنجاح ✅");
        if (setIsBlockedByMe) setIsBlockedByMe(false);

        // Emit an event to the server to notify that the user has been unblocked
        if (socket) {
          socket.emit("unblockUserAction", { 
            unblockedBy: currentUser._id, // you unblocked the user
            targetUserId: chatWith._id    // the user you unblocked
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
        
        {/*id for the user profile link*/}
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