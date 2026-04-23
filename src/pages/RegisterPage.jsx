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
  CircularProgress,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Person,
  Email,
  Lock,
  Phone,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, getAuth } from "firebase/auth";
import { auth, db, storage } from "../firebase";
import { doc, setDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phoneNumber, setphoneNumber] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setisLoading] = useState(false);
  const [image, setImage] = useState(null);

  const navigate = useNavigate();

  // @ts-ignore
  const handleRegister = async (eo) => {
    eo.preventDefault();
  try {
    setisLoading(true);

    if (!name || !email || !password || !confirmPassword || !phoneNumber) {
      alert("Please fill all fields");
      setisLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      setisLoading(false);
      return;
    }

    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    const user = userCredential.user;

    let imageUrl = "";

    // if (image) {
    //   const imageRef = ref(storage, `users/${user.uid}`);
    //   await uploadBytes(imageRef, image);
    //   imageUrl = await getDownloadURL(imageRef);
    // }

    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      name: name,
      email: email,
      phone : phoneNumber,
      image: imageUrl || "https://i.pravatar.cc/150",
    });

    setisLoading(false);
    navigate("/chat");

  } catch (error) {
    console.log(error);
    // @ts-ignore
    alert(error.message);
    setisLoading(false);
  }
};

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        // خلفية متدرجة عصرية
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: 2,
      }}
    >
      <Container maxWidth="xs">
        <Paper
          elevation={10}
          sx={{
            p: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            borderRadius: 4, // حواف ناعمة
            backgroundColor: "background.paper",
            backdropFilter: "blur(10px)",
          }}
        >
          <Typography
            variant="h4"
            component="h1"
            gutterBottom
            sx={{ fontWeight: "bold", color: "text.primary" }}
          >
            Create Account
          </Typography>


          <Box component="form"  onSubmit={handleRegister} sx={{ width: "100%" }}>
            <TextField
              fullWidth
              label="Full Name"
              margin="normal"
              value={name}
              autoComplete="off"
              onChange={(e) => setName(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person color="primary" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              label="Email Address"
              margin="normal"
              value={email}
              autoComplete="off"
              onChange={(e) => setEmail(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email color="primary" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              label="Password"
              type={showPassword ? "text" : "password"}
              margin="normal"
              value={password}
              autoComplete="off"
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="primary" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              label="Confirm Password"
              type="password"
              margin="normal"
              autoComplete="off"
              sx={{ mb: 3 }}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="primary" />
                  </InputAdornment>
                ),
                
              }}
            />

            <TextField
              fullWidth
              label="Phone Number"
              type="text"
              margin="normal"
              autoComplete="off"
              sx={{ mb: 3 }}
              value={phoneNumber}
              // @ts-ignore
              onChange={(e) => setphoneNumber(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Phone color="primary" />
                  </InputAdornment>
                ),
              }}
            />

            {/* <Button variant="outlined" component="label" sx={{ mb: 2 }}>
              Upload Image
              <input
                type="file"
                hidden
                accept="image/*"
                // @ts-ignore
                onChange={(e) => setImage(e.target.files[0])}
              />
            </Button> */}

            <Button
            type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{
                py: 1.5,
                borderRadius: 2,
                fontSize: "1.1rem",
                textTransform: "none",
                fontWeight: "bold",
                background: "linear-gradient(45deg, #667eea 30%, #764ba2 90%)",
                boxShadow: "0 3px 5px 2px rgba(118, 75, 162, .3)",
                "&:hover": {
                  background:
                    "linear-gradient(45deg, #764ba2 30%, #667eea 90%)",
                },
              }}
            >
              {isLoading ? (
                <CircularProgress sx={{ color: "white", fontSize: 28 }} />
              ) : (
                "Register Now"
              )}
            </Button>
          </Box>

          <Typography variant="body2" sx={{ mt: 3 }}>
            Already have an account?{" "}
            <Button
              variant="text"
              size="small"
              onClick={() => navigate("/login")}
              sx={{ fontWeight: "bold", textTransform: "none" }}
            >
              Sign In
            </Button>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}

export default RegisterPage;
