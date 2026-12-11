// @ts-nocheck
import { Email, Person, Phone } from "@mui/icons-material";
import {
  Avatar,
  Box, Button,
  CircularProgress,
  Container,
  Paper,
  TextField, Typography
} from "@mui/material";
import { useEffect, useState } from "react";
import API from "../api/axios";
import NotFound from "./NotFound";

const EditProfile = () => {
  const [userData, setUserData] = useState(null);
  const [progress, setProgress] = useState(false);
  const [loadingPage, setLoadingPage] = useState(true);

useEffect(() => {
  const fetchUserProfile = async () => {
    try {
      const response = await API.get("/auth/me"); 
      
      
      if (response.data) {
        setUserData(response.data); 
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
    } finally {
      setLoadingPage(false);
    }
  };

  fetchUserProfile();
}, []);

  const updateData = async (event) => {
    event.preventDefault();
    setProgress(true);
    
    const data = new FormData(event.currentTarget);
    const updatedFields = {
      username: data.get("username"), 
      email: data.get("email"),
      phone: data.get("phone"),
    };

    try {
      const response = await API.put("/users/update", updatedFields);
      
      if (response.data.success) {
        alert("تم تحديث البيانات بنجاح ✅");
        setUserData(response.data.user); 
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      // إظهار رسالة الخطأ المخصصة القادمة من السيرفر (مثل الإيميل مستخدم بالفعل)
      alert(error.response?.data?.message || "حدث خطأ أثناء التحديث");
    } finally {
      setProgress(false);
    }
  };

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
          <Typography variant="h5" fontWeight="bold" gutterBottom>Edit Your Profile</Typography>

          {/* 🎯 استخدام الـ Optional Chaining لضمان استقرار الرندر */}
          <Avatar sx={{ width: 100, height: 100, mb: 3, bgcolor: "primary.main", fontSize: "2.5rem" }}>
            {userData?.username ? userData.username[0].toUpperCase() : "?"}
          </Avatar>

          <Box component="form" onSubmit={updateData} sx={{ width: "100%" }}>
            <TextField
              key={`username-${userData?.username || ''}`}
              fullWidth
              label="Username"
              name="username"
              defaultValue={userData?.username || ""}
              margin="normal"
              InputProps={{ startAdornment: <Person sx={{ mr: 1, color: 'gray' }} /> }}
            />
            
            <TextField
              key={`email-${userData?.email || ''}`}
              fullWidth
              label="Email"
              name="email"
              defaultValue={userData?.email || ""}
              margin="normal"
              InputProps={{ startAdornment: <Email sx={{ mr: 1, color: 'gray' }} /> }}
            />

            <TextField
              key={`phone-${userData?.phone || ''}`}
              fullWidth
              label="Phone Number"
              name="phone"
              defaultValue={userData?.phone || ""}
              margin="normal"
              InputProps={{ startAdornment: <Phone sx={{ mr: 1, color: 'gray' }} /> }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={progress}
              sx={{ mt: 4, py: 1.5, fontWeight: "bold" }}
            >
              {progress ? <CircularProgress size={24} color="inherit" /> : "Update Profile"}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default EditProfile;