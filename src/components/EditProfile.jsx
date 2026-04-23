// @ts-nocheck
import { 
  Box, Button, Container, TextField, Typography, Avatar, CircularProgress, Paper 
} from "@mui/material";
import { Person, Email, Phone } from "@mui/icons-material";
import { useState, useEffect } from "react";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { auth, db } from "../firebase"; // تأكد من استيراد auth
import NotFound from "./NotFound";

const EditProfile = () => {
  const [userData, setUserData] = useState(null);
  const [progress, setProgress] = useState(false);
  const [loadingPage, setLoadingPage] = useState(true);

  useEffect(() => {
    // 1. التأكد إن فيه يوزر مسجل دخول حالياً
    const user = auth.currentUser;
    
    if (user) {
      const userRef = doc(db, "users", user.uid);
      
      // 2. بدأ مراقبة البيانات في الصفحة دي بس
      const unsubscribe = onSnapshot(userRef, (docSnap) => {
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        }
        setLoadingPage(false);
      }, (error) => {
        console.error("Error fetching user:", error);
        setLoadingPage(false);
      });

      // 3. أهم خطوة: تنظيف المراقبة عند الخروج من الصفحة
      return () => unsubscribe();
    } else {
      setLoadingPage(false);
    }
  }, []);

  const updateData = async (event) => {
    event.preventDefault();
    setProgress(true);
    const data = new FormData(event.currentTarget);
    
    try {
      const user = auth.currentUser;
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        name: data.get("name"),
        email: data.get("email"),
        phone: data.get("phone"),
      });
      alert("تم تحديث البيانات بنجاح ✅");
    } catch (error) {
      alert("حدث خطأ أثناء التحديث");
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

  if (!userData) return <NotFound/>;

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", bgcolor: "#f4f7f6", p: 2 }}>
      <Container maxWidth="xs">
        <Paper elevation={4} sx={{ p: 4, display: "flex", flexDirection: "column", alignItems: "center", borderRadius: 4 }}>
          <Typography variant="h5" fontWeight="bold" gutterBottom>Edit Your Profile</Typography>

          <Avatar sx={{ width: 100, height: 100, mb: 3, bgcolor: "primary.main", fontSize: "2.5rem" }}>
            {userData.name ? userData.name[0].toUpperCase() : "?"}
          </Avatar>

          <Box component="form" onSubmit={updateData} sx={{ width: "100%" }}>
            <TextField
              key={`name-${userData.name}`} // يضمن التحديث بمجرد وصول الداتا
              fullWidth
              label="Full Name"
              name="name"
              defaultValue={userData.name || ""}
              margin="normal"
              InputProps={{ startAdornment: <Person sx={{ mr: 1, color: 'gray' }} /> }}
            />
            
            <TextField
              key={`email-${userData.email}`}
              fullWidth
              label="Email"
              name="email"
              defaultValue={userData.email || ""}
              margin="normal"
              InputProps={{ startAdornment: <Email sx={{ mr: 1, color: 'gray' }} /> }}
            />

            <TextField
              key={`phone-${userData.phone}`}
              fullWidth
              label="Phone Number"
              name="phone"
              defaultValue={userData.phone || ""}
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