// @ts-nocheck
import { Box, Typography, keyframes } from "@mui/material";
import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import { useNavigate } from "react-router-dom";
import API from "../api/Axios";
import io from "socket.io-client";

// أنيميشن ظهور ناعم مع حركة خفيفة للأعلى
const fadeInUp = keyframes`
  0% {
    opacity: 0;
    transform: translateY(24px) scale(0.96);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

// أنيميشن طفو مستمر خفيف
const float = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-8px);
  }
`;

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

function ChatLayout({ currentUser, setCurrentUser, chatWith, setChatWith }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    const checkAuth = async () => {
      if (!localStorage.getItem("token")) {
        navigate("/login");
        return;
      }
      try {
        const response = await API.get("/auth/me");
        setCurrentUser(response.data);
      } catch (error) {
        localStorage.removeItem("token");
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  useEffect(() => {
    if (!currentUser?._id) return;

    const newSocket = io(BACKEND_URL, {
      query: { userId: currentUser._id },
      transports: ["websocket"],
    });

    setSocket(newSocket);
    newSocket.on("getOnlineUsers", (users) => setOnlineUsers(users));

    return () => newSocket.close();
  }, [currentUser]);

  if (loading)
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        Loading...
      </Box>
    );

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      <Sidebar
        currentUser={currentUser}
        setChatWith={setChatWith}
        onlineUsers={onlineUsers}
      />
      <Box sx={{ display: "flex", flexDirection: "column", flex: 1 }}>
        {chatWith ? (
          <ChatWindow
            currentUser={currentUser}
            chatWith={chatWith}
            socket={socket}
          />
        ) : (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              height: "100vh",
              bgcolor: "#f5f7fb",
              textAlign: "center",
              px: 3,
            }}
          >
            <Box
              sx={{
                animation: `${fadeInUp} 0.8s ease-out forwards, ${float} 3s ease-in-out 0.8s infinite`,
              }}
            >
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 800,
                  letterSpacing: "-0.5px",
                  mb: 1.5,
                  background: "linear-gradient(135deg, #1976d2 0%, #6a11cb 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Welcome{currentUser?.name ? `, ${currentUser.name}` : ""}! 👋
              </Typography>

              <Typography
                variant="h6"
                sx={{
                  color: "text.secondary",
                  fontWeight: 400,
                  maxWidth: 420,
                }}
              >
                Select a conversation from the sidebar to start chatting in real time
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default ChatLayout;