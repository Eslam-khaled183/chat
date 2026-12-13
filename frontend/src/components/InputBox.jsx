
// @ts-nocheck
import React, { useRef, useState, useEffect } from "react";
import { Box, TextField, Button } from "@mui/material";

function InputBox({ sendMessage, currentUser, chatWith, socket }) {
  const [message, setMessage] = useState("");
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [chatWith]);

  const updateTypingStatus = (isTypingStatus) => {
    if (!currentUser || !chatWith || !socket) return;

    const currentId = String(
      currentUser?._id || currentUser?.id || currentUser?.uid
    );

    const targetId = String(
      chatWith?._id || chatWith?.id || chatWith?.uid
    );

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

    updateTypingStatus(false);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
      return;
    }

    updateTypingStatus(true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      updateTypingStatus(false);
    }, 2000);
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        width: "100%",
        boxSizing: "border-box",
        p: 1,
        gap: 1,
      }}
    >
      <TextField
        fullWidth
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message..."
        autoComplete="off"
        onKeyDown={handleKeyDown}
        sx={{
          minWidth: 0,
          "& .MuiInputBase-root": {
            minHeight: 56,
          },
        }}
      />

      <Button
        variant="contained"
        onClick={handleSend}
        sx={{
          minWidth: 75,
          height: 56,
          flexShrink: 0,
        }}
      >
        Send
      </Button>
    </Box>
  );
}

export default InputBox;
