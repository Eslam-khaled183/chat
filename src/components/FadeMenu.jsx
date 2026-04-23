import * as React from "react";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { IconButton } from "@mui/material";
import { MoreVertSharp } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { arrayRemove, arrayUnion, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";

// @ts-ignore
export default function FadeMenu({ onFirstMessage, currentUser, chatWith, isBlockedByMe}) {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  // @ts-ignore
  const handleClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleBlockUser = async () => {
    await updateDoc(doc(db, "users", currentUser.uid), { blockedUsers: arrayUnion(chatWith.uid) });
    handleClose();
  };

  const handleUnblock = async () => {
    await updateDoc(doc(db, "users", currentUser.uid), { blockedUsers: arrayRemove(chatWith.uid) });
    handleClose();
  };

  return (
    <div>
      <IconButton onClick={handleClick}><MoreVertSharp /></IconButton>
      <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
        <MenuItem onClick={() => { handleClose(); navigate("/profile"); }}>Profile</MenuItem>
        <MenuItem onClick={() => { onFirstMessage(); handleClose(); }}>First Message</MenuItem>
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