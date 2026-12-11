// @ts-nocheck
import React, { useEffect, useState, useContext } from "react";
import { Box, Typography, List, ListItem, ListItemText, IconButton, Avatar, ListItemAvatar, Badge, ListItemButton, Divider } from "@mui/material";
import { Logout, DarkMode, LightMode, Person } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import API from "../api/Axios";
import { ThemeContext } from "../pages/ThemeContext";

function Sidebar({ currentUser, setChatWith, onlineUsers }) {
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);

  useEffect(() => {
    if (!currentUser?._id) return;

    const fetchUsers = async () => {
      try {
        const response = await API.get("/users");
        const filtered = response.data.filteredUser.filter(u => u._id !== currentUser._id);
        setUsers(filtered);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchUsers();
  }, [currentUser]);

  return (
    <Box sx={{ width: 300, height: "100vh", bgcolor: "background.paper", borderRight: "1px solid", borderColor: "divider", display: "flex", flexDirection: "column" }}>
      <Box sx={{ p: 2, display: "flex", justifyContent: "space-between", alignItems: "center", bgcolor: isDarkMode ? "rgba(255,255,255,0.05)" : "#f8f9fa" }}>
        <Typography variant="h6" sx={{ fontWeight: "bold", color: "primary.main" }}>Messages</Typography>
        <Box>
          <IconButton onClick={toggleTheme} color="inherit">{isDarkMode ? <LightMode sx={{ color: "#ffc107" }} /> : <DarkMode />}</IconButton>
          <IconButton onClick={() => navigate("/edit")} color="inherit"><Person /></IconButton>
          <IconButton onClick={() => { localStorage.removeItem("token"); navigate("/login", { replace: true }); }} color="error"><Logout fontSize="small" /></IconButton>
        </Box>
      </Box>
      <Divider />
      <List sx={{ flexGrow: 1, overflowY: "auto", p: 1 }}>
        {users.map((user) => {
          const isUserOnline = onlineUsers?.includes(user._id);
          const displayName = user.username || "User";

          return (
            <ListItem key={user._id} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton onClick={() => setChatWith(user)} sx={{ borderRadius: "12px" }}>
                <ListItemAvatar>
                  <Badge overlap="circular" anchorOrigin={{ vertical: "bottom", horizontal: "right" }} variant="dot"
                    sx={{ "& .MuiBadge-badge": { backgroundColor: isUserOnline ? "#44b700" : "#bdbdbd" } }}>
                    <Avatar sx={{ bgcolor: "primary.main" }}>{displayName[0].toUpperCase()}</Avatar>
                  </Badge>
                </ListItemAvatar>
                <ListItemText primary={displayName} secondary={isUserOnline ? "متصل الآن" : "غير متصل"} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );
}

export default Sidebar;