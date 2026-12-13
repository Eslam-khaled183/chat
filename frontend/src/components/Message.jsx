
import React from "react";
import { Typography, Box } from "@mui/material";

function Message({ message, currentUser }) {
  const isMe = message.senderId === currentUser?._id;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: isMe ? "flex-end" : "flex-start",
        width: "100%",
        mb: 1.5,
      }}
    >
      <Typography
        sx={{
          p: 1.5,
          borderRadius: "18px",
          borderBottomRightRadius: isMe ? "2px" : "18px",
          borderBottomLeftRadius: isMe ? "18px" : "2px",
          bgcolor: isMe ? "primary.main" : "background.paper",
          color: isMe ? "white" : "text.primary",
          maxWidth: "75%",
          wordBreak: "break-word",
          boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
          border: isMe ? "none" : "1px solid",
          borderColor: "divider",
          fontSize: "0.95rem",
        }}
      >
        {message.text}
      </Typography>

      {isMe && (
        <Box sx={{ display: "flex", alignItems: "center", mt: 0.3, px: 0.5 }}>
          <Typography
            sx={{
              fontSize: "12px",
              color: message.seen ? "#34b7f1" : "text.secondary",
            }}
          >
            {message.seen ? "✓✓" : "✓"}
          </Typography>
        </Box>
      )}
    </Box>
  );
}

export default Message;
