// @ts-nocheck
import React, { useRef, useState, useEffect } from "react";
import { Box, TextField, Button } from "@mui/material";

function InputBox({ sendMessage, currentUser, chatWith, socket }) {
  const [message, setMessage] = useState("");
  const typingTimeoutRef = useRef(null);

  // Cleanup the typing timeout when the component unmounts or when chatWith changes
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [chatWith]);

  const updateTypingStatus = (isTypingStatus) => {
    if (!currentUser || !chatWith || !socket) return;

    const currentId = String(currentUser?._id || currentUser?.id || currentUser?.uid);
    const targetId = String(chatWith?._id || chatWith?.id || chatWith?.uid);

    // تحديد اسم الحدث بناءً على الحالة عشان يطابق الباك إند
    const eventName = isTypingStatus ? "typing" : "stopTyping";

    socket.emit(eventName, {
      senderId: currentId,
      receiverId: targetId,
    });
  };

  const handleSend = () => {
    if (!message.trim()) return;
    sendMessage(message);
    setMessage("");

    // stop typing when the message is sent
    updateTypingStatus(false);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
  };

  const handelKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
      return;
    }

    // send typing status to the server
    updateTypingStatus(true);

    // Clear the previous timeout if it exists
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    //  Set a new timeout to stop typing after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      updateTypingStatus(false);
    }, 2000);
  };

  return (
    <Box sx={{ display: "flex", p: 1, gap: 1 }}>
      <TextField
        fullWidth
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message..."
        autoComplete="off"
        onKeyDown={handelKeyDown}
      />
      <Button variant="contained" onClick={handleSend}>
        Send
      </Button>
    </Box>
  );
}

export default InputBox;