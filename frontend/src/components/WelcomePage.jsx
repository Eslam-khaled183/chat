// @ts-nocheck
import React from "react";
import { Box, Typography, Button, Container, Stack , Paper} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import ChatIcon from "@mui/icons-material/Chat";
import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";

const WelcomePage = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #1976d2 0%, #00d4ff 100%)",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* دوائر ديكورية في الخلفية */}
      <Box
        sx={{
          position: "absolute",
          width: "300px",
          height: "300px",
          borderRadius: "50%",
          background: "rgba(255, 255, 255, 0.1)",
          top: "-50px",
          left: "-50px",
        }}
      />

      <Container maxWidth="sm">
        <Paper
          component={motion.div}
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          elevation={10}
          sx={{
            p: 5,
            textAlign: "center",
            borderRadius: 5,
            backdropFilter: "blur(10px)",
            bgcolor: "rgba(255, 255, 255, 0.9)",
          }}
        >
          {/* Logo Animation */}
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <ChatIcon sx={{ fontSize: 80, color: "#1976d2", mb: 2 }} />
          </motion.div>

          <Typography variant="h3" fontWeight="bold" gutterBottom color="primary">
            Welcome to your chat
          </Typography>


          <Stack spacing={2} direction="column">
            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={() => navigate("/login")}
              sx={{
                py: 1.5,
                fontSize: "1.1rem",
                borderRadius: "30px",
                textTransform: "none",
                fontWeight: "bold",
                boxShadow: "0 4px 15px rgba(25, 118, 210, 0.4)",
              }}
            >
              Sign In
            </Button>

            <Button
              variant="outlined"
              size="large"
              fullWidth
              onClick={() => navigate("/register")}
              sx={{
                py: 1.5,
                fontSize: "1.1rem",
                borderRadius: "30px",
                textTransform: "none",
                fontWeight: "bold",
                borderWidth: 2,
                "&:hover": { borderWidth: 2 },
              }}
            >
              Sign Up
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};

export default WelcomePage;