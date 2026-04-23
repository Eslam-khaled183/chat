// @ts-nocheck

import React, { useEffect, useState, useContext } from "react";
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Avatar,
  ListItemAvatar,
  Badge,
  ListItemButton,
  Divider,
} from "@mui/material";
import { collection, onSnapshot, query, doc, updateDoc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { Logout, DarkMode, LightMode, Person } from "@mui/icons-material"; // ضفنا أيقونات المود
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { ThemeContext } from "../pages/ThemeContext"; // استيراد الكونتكست بتاعك

function Sidebar({ currentUser, setChatWith}) {
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();
  
  // 1. استهلاك الدارك مود من الـ Context
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, "users"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map((doc) => doc.data());
      const filtered = usersData.filter((u) => u.uid !== currentUser.uid);
      setUsers(filtered);
    });
    return () => unsubscribe();
  }, [currentUser]);

  const handleLogout = async () => {
    const userRef = doc(db, "users", currentUser.uid);
    await updateDoc(userRef, { isOnline: false });
    signOut(auth).then(() => {
    // نضمن إننا مش هننقل المستخدم غير لما العملية تنتهي تماماً
    navigate("/", { replace: true }); 
  }).catch((err) => console.log(err));
  };

  return (
    <Box
      sx={{
        width: 300,
        height: "100vh",
        // 2. استخدام ألوان الثيم بدلاً من #fff
        bgcolor: "background.paper", 
        borderRight: "1px solid",
        borderColor: "divider",
        display: "flex",
        flexDirection: "column",
        transition: "0.3s", // نعومة في تحول الألوان
      }}
    >
      {/* Header الـ Sidebar */}
      <Box sx={{ 
        p: 2, 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        bgcolor: isDarkMode ? "rgba(255,255,255,0.05)" : "#f8f9fa" 
      }}>
        <Typography variant="h6" sx={{ fontWeight: "bold", color: "primary.main" }}>
          Messages
        </Typography>

        <Box>
          {/* 3. زرار تبديل الدارك واللايت مود */}
          <IconButton onClick={toggleTheme} color="inherit" title="تبديل المظهر">
            {isDarkMode ? <LightMode sx={{ color: "#ffc107" }} /> : <DarkMode />}
          </IconButton>

          <IconButton  onClick={() => {
            navigate("/edit")
          }} color="inherit" title="حسابي">
            <Person/>
          </IconButton>

          <IconButton onClick={handleLogout} color="error" title="تسجيل الخروج">
            <Logout fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <Divider />

      {/* قائمة المستخدمين */}
      <List sx={{ flexGrow: 1, overflowY: "auto", p: 1 }}>
        {users.map((user) => (
          <ListItem key={user.uid} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              onClick={() => setChatWith(user)}
              sx={{
                borderRadius: "12px",
                "&:hover": { 
                   bgcolor: isDarkMode ? "rgba(255,255,255,0.08)" : "#f0f7ff" 
                },
              }}
            >
              <ListItemAvatar>
                <Badge
                  overlap="circular"
                  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                  variant="dot"
                  sx={{
                    "& .MuiBadge-badge": {
                      backgroundColor: user.isOnline ? "#44b700" : "#bdbdbd",
                      color: user.isOnline ? "#44b700" : "#bdbdbd",
                      boxShadow: `0 0 0 2px ${isDarkMode ? "#1e1e1e" : "#fff"}`,
                    },
                  }}
                >
                  <Avatar sx={{ bgcolor: "primary.main" }}>
                    {user.name ? user.name[0].toUpperCase() : "U"}
                  </Avatar>
                </Badge>
              </ListItemAvatar>

              <ListItemText
                primary={user.name}
                secondary={user.isOnline ? "متصل الآن" : "غير متصل"}
                primaryTypographyProps={{
                  fontWeight: user.isOnline ? "bold" : "normal",
                  fontSize: "1rem",
                  color: "text.primary", // يقلب أبيض أو أسود لوحده
                }}
                secondaryTypographyProps={{
                  fontSize: "0.75rem",
                  // لون الحالة (أخضر للمتصل)
                  sx: { color: user.isOnline ? "#4caf50" : "text.secondary" }
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );
}

export default Sidebar;