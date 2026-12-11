// @ts-nocheck
import React from "react";
import { Box, Typography, Button, Container } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import HomeIcon from "@mui/icons-material/Home";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        {/* الجزء الخاص بالأنيميشن للرقم 404 */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1, rotate: 360 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: "6rem", md: "10rem" },
              fontWeight: 900,
              color: "primary.main",
              textShadow: "4px 4px 0px #e3f2fd",
              mb: -2,
            }}
          >
            404
          </Typography>
        </motion.div>

        {/* أيقونة الخطأ مع حركة نبض */}
        <motion.div
          animate={{ y: [0, -20, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <ErrorOutlineIcon sx={{ fontSize: 80, color: "error.light", mb: 2 }} />
        </motion.div>

        <Typography variant="h4" fontWeight="bold" gutterBottom>
            Ooops! Page Not Found !
        </Typography>

        {/* زرار الرجوع */}
        <Button
          variant="contained"
          size="large"
          startIcon={<HomeIcon />}
          onClick={() => navigate("/")}
          sx={{
            px: 4,
            py: 1.5,
            borderRadius: "30px",
            fontSize: "1.1rem",
            textTransform: "none",
            boxShadow: "0 10px 20px rgba(25, 118, 210, 0.2)",
            "&:hover": {
              transform: "scale(1.05)",
              transition: "0.2s",
            },
          }}
        >
          Go To Home
        </Button>
      </Box>
    </Container>
  );
};

export default NotFound;