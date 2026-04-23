import React from "react";
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Divider,
  Stack,
  IconButton,
} from "@mui/material";
import { Person, Email, Phone, Edit } from "@mui/icons-material";
import NotFound from "./NotFound";

// @ts-ignore
function ProfilePage({ chatWith }) {
  
  if(!chatWith) return <NotFound/>
  
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        p: 4,
        bgcolor: "#f9f9f9",
        minHeight: "100vh",
      }}
    >
      <Paper
        elevation={3}
        sx={{
          width: "100%",
          maxWidth: 450,
          p: 4,
          borderRadius: 4,
          textAlign: "center",
        }}
      >
        {/* الصورة والاسم */}
        <Avatar
          sx={{
            width: 100,
            height: 100,
            margin: "0 auto 20px",
            bgcolor: "#1976d2",
            fontSize: "3rem",
          }}
        >
          { chatWith?.name[0].toUpperCase()}
        </Avatar>
        <Typography variant="h5" sx={{ fontWeight: "bold" }}>
          { chatWith?.name}
        </Typography>

        <Divider sx={{ mb: 3 }} />

        {/* بيانات البروفايل */}
        <Stack spacing={3} sx={{ textAlign: "left" }}>
          <ProfileField
            icon={<Person color="primary" />}
            label="Full Name"
            value={chatWith?.name || "Username not available"}
          />
          <ProfileField
            icon={<Email color="primary" />}
            label="Email"
            value={ chatWith?.email || "email not found"}
          />
          <ProfileField
            icon={<Phone color="primary" />}
            label="Phone Number"
            value={ chatWith?.phone || "phone not found"}
          />
        </Stack>

        <Divider sx={{ my: 3 }} />
      </Paper>
    </Box>
  );
}

// Ruesable Component
// @ts-ignore
const ProfileField = ({ icon, label, value }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
    {icon}
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1" sx={{ fontWeight: 500 }}>
        {value}
      </Typography>
    </Box>
  </Box>
);

export default ProfilePage;
