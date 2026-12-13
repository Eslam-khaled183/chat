import React, { useState } from "react";
import { 
  Box, 
  TextField, 
  Button, 
  Typography, 
  Paper, 
  InputAdornment, 
  IconButton,
  Container,
  Link,
  CircularProgress
} from "@mui/material";
import { 
  Visibility, 
  VisibilityOff, 
  Email, 
  Lock 
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

function LoginPage({setCurrentUser}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setisLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setisLoading(true)
    if (!email || !password) {
      alert("Please enter your credentials");
      setisLoading(false)
      return;
    }
    //login user
    try {
      const response = await API.post("/auth/login",{email,password})
      const {token,user} = response.data
      localStorage.setItem("token",token)
      if(user){
        setCurrentUser(user)
      }
      setisLoading(false)
      alert("welcome back!")
      navigate("/chat", { replace: true });
    } catch (error) {
      console.log(error)
      alert(error.response?.data?.message || "Login failed")
      setisLoading(false)
    }

    
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: 2,
      }}
    >
      <Container maxWidth="xs">
        <Paper
          elevation={12}
          sx={{
            p: 5,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            borderRadius: 5,
            backgroundColor: "background.paper",
            backdropFilter: "blur(10px)",
          }}
        >
        
          <Box
            sx={{
              width: 60,
              height: 60,
              borderRadius: "50%",
              backgroundColor: "#764ba2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 2,
              boxShadow: "0 4px 10px rgba(0,0,0,0.2)"
            }}
          >
            <Lock sx={{ color: "white", fontSize: 30 }} />
          </Box>

          <Typography 
            variant="h4" 
            sx={{ fontWeight: "800", color: "text.primary", mb: 1 }}
          >
            Welcome Back
          </Typography>
          
          <Typography variant="body2" color="textSecondary" sx={{ mb: 4 }}>
            Please enter your details to sign in
          </Typography>

          <Box component="form" sx={{ width: "100%" }}>
            <TextField
              fullWidth
              label="Email Address"
              variant="outlined"
              margin="normal"
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email color="primary" />
                  </InputAdornment>
                ),
              }}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
            />

            <TextField
              fullWidth
              label="Password"
              type={showPassword ? "text" : "password"}
              variant="outlined"
              margin="normal"
              autoComplete="off"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="primary" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
            />

            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={handleLogin}
              sx={{
                mt: 4,
                py: 1.8,
                borderRadius: 3,
                fontWeight: "bold",
                fontSize: "1rem",
                textTransform: "none",
                background: "linear-gradient(45deg, #667eea 30%, #764ba2 90%)",
                transition: "0.3s",
                "&:hover": {
                  transform: "translateY(-2px)",
                  boxShadow: "0 6px 20px rgba(118, 75, 162, 0.4)",
                },
              }}
            >
              {isLoading ? <CircularProgress sx={{ color: "white", fontSize: 28 }} /> : "Sign In"}
            </Button>
          </Box>

          <Typography variant="body2" sx={{ mt: 4 }}>
            Don't have an account?{" "}
            <Button 
              variant="text" 
              size="small" 
              onClick={() => navigate("/register")}
              sx={{ fontWeight: "700", textTransform: "none", color: "#667eea" }}
            >
              Create one
            </Button>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}

export default LoginPage;