// @ts-nocheck
import { 
  Box, Container, Typography, Avatar, CircularProgress, Paper, List, ListItem, ListItemIcon, ListItemText 
} from "@mui/material";
import { Person, Email, Phone } from "@mui/icons-material";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom"; // 🎯 عشان نلقط الـ ID من الرابط
import API from "../api/axios";
import NotFound from "./NotFound";

const ViewUserProfile = () => {
  const { id } = useParams(); // 🎯 لقط الـ ID بتاع الشخص اللي بنكلمه
  const [userData, setUserData] = useState(null);
  const [loadingPage, setLoadingPage] = useState(true);

  useEffect(() => {
  const fetchUserProfile = async () => {
    try {
      // 🎯 التعديل 1: أضفنا /profile/ في النص قبل الـ id
      const response = await API.get(`/users/profile/${id}`); 
      
      // 🎯 التعديل 2: قرأنا الـ .user عشان يطابق الكنترولر بتاعك
      if (response.data && response.data.user) {
        setUserData(response.data.user); 
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
    } finally {
      setLoadingPage(false);
    }
  };

  if (id) fetchUserProfile();
}, [id]);

  if (loadingPage) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!userData) return <NotFound />;

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", bgcolor: "#f4f7f6", p: 2 }}>
      <Container maxWidth="xs">
        <Paper elevation={4} sx={{ p: 4, display: "flex", flexDirection: "column", alignItems: "center", borderRadius: 4 }}>
          
          <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
            User Profile
          </Typography>

          {/* الصورة أو الحرف الأول من اسمه */}
          <Avatar sx={{ width: 120, height: 120, mb: 4, bgcolor: "secondary.main", fontSize: "3rem" }}>
            {userData?.username ? userData.username[0].toUpperCase() : "?"}
          </Avatar>

          {/* عرض البيانات بشكل شيك ونظيف بدون فورم أو تعديل */}
          <List sx={{ width: "100%" }}>
            <ListItem>
              <ListItemIcon><Person color="primary" /></ListItemIcon>
              <ListItemText primary="Username" secondary={userData?.username || "Not provided"} />
            </ListItem>

            <ListItem sx={{ my: 1 }}>
              <ListItemIcon><Email color="primary" /></ListItemIcon>
              <ListItemText primary="Email Address" secondary={userData?.email || "Not provided"} />
            </ListItem>

            <ListItem>
              <ListItemIcon><Phone color="primary" /></ListItemIcon>
              <ListItemText primary="Phone Number" secondary={userData?.phone || "Not provided"} />
            </ListItem>
          </List>

        </Paper>
      </Container>
    </Box>
  );
};

export default ViewUserProfile;