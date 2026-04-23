// @ts-nocheck
import React from "react";
import { Typography, Box } from "@mui/material";

function Message({ message, currentUser }) {
  const isMe = message.senderId === currentUser.uid;

  // 🔥 التصليح هنا: لازم نعرف المتغير status الأول
  // بنستخدم الاختيار الشرطي (?.) عشان لو الـ status لسه مجاش من الفايربيز الكود ميهنجش
  const status = message.status ; 

  return (
    <Box
      sx={{
        display: "flex",
        // التعديل ده عشان علامة الصح تظهر "تحت" الرسالة مش جنبها وتضيق المساحة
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
          // استخدم ألوان MUI عشان تقلب معاك دارك ولايت لوحدها
          bgcolor: isMe ? "primary.main" : "background.paper",
          color: isMe ? "white" : "text.primary",
          maxWidth: "75%",
          wordBreak: "break-word",
          boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
          border: isMe ? "none" : "1px solid",
          borderColor: "divider",
          fontSize: "0.95rem",
          lineHeight: 1.4,
        }}
      >
        {message.text}
      </Typography>

      {isMe && (
        <Box sx={{ display: "flex", alignItems: "center", mt: 0.3, px: 0.5 }}>
          <Typography
            sx={{
              fontSize: "12px",
              // لون أزرق سماوي للـ Seen ورمادي للباقي
              color: status === "seen" ? "#34b7f1" : "text.secondary",
              display: "flex",
              alignItems: "center",
              gap: "2px"
            }}
          >
            {status === "sent" && "✓"}
            {(status === "delivered" || status === "seen") && "✓✓"}
            {status === "seen" && (
              <span style={{ fontSize: "10px", marginLeft: "4px", fontWeight: "bold" }}>
                seen
              </span>
            )}
          </Typography>
        </Box>
      )}
    </Box>
  );
}

export default Message;