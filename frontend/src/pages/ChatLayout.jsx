
// @ts-nocheck
import {
  Box,
  Typography,
  keyframes,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import API from "../api/axios";
import ChatWindow from "../components/ChatWindow";
import Sidebar from "../components/Sidebar";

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

const float = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-8px);
  }
`;

const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const SIDEBAR_WIDTH = 320;

function ChatLayout({
  currentUser,
  setCurrentUser,
  chatWith,
  setChatWith,
}) {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(true);

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        navigate("/login", { replace: true });
        return;
      }

      try {
        const response = await API.get("/auth/me");
        setCurrentUser(response.data);
      } catch (error) {
        localStorage.removeItem("token");
        setCurrentUser(null);
        navigate("/login", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigate, setCurrentUser]);

  // Socket connection
  useEffect(() => {
    if (!currentUser?._id) return;

    const newSocket = io(BACKEND_URL, {
      query: { userId: currentUser._id },
      transports: ["websocket"],
    });

    setSocket(newSocket);

    newSocket.on("getOnlineUsers", (users) => {
      setOnlineUsers(users);
    });

    return () => {
      newSocket.close();
    };
  }, [currentUser]);

  // Sidebar responsive behavior
  useEffect(() => {
    if (!isMobile) {
      setMobileSidebarOpen(true);
    } else if (!chatWith) {
      setMobileSidebarOpen(true);
    }
  }, [isMobile, chatWith]);

  // Select chat
  const handleSelectChat = (user) => {
    if (isMobile && !chatWith) {
      navigate("/chat");
    }

    setChatWith(user);

    if (isMobile) {
      setMobileSidebarOpen(false);
    }
  };

  // Handle mobile browser Back button
  useEffect(() => {
    if (!isMobile || !chatWith) return;

    const handleBrowserBack = () => {
      setChatWith(null);
      setMobileSidebarOpen(true);
    };

    window.addEventListener("popstate", handleBrowserBack);

    return () => {
      window.removeEventListener("popstate", handleBrowserBack);
    };
  }, [isMobile, chatWith, setChatWith]);

  // Back to sidebar
  const handleBackToSidebar = () => {
    setMobileSidebarOpen(true);
    setChatWith(null);
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          "@supports (height: 100dvh)": {
            height: "100dvh",
          },
        }}
      >
        Loading...
      </Box>
    );
  }

  const showSidebar = isMobile ? mobileSidebarOpen : true;
  const showChatArea = isMobile ? !mobileSidebarOpen : true;

  return (
    <Box
      sx={{
        display: "flex",
        height: "100vh",
        minHeight: 0,
        overflow: "hidden",
        "@supports (height: 100dvh)": {
          height: "100dvh",
        },
      }}
    >
      {/* Sidebar */}
      {showSidebar && (
        <Box
          sx={{
            width: isMobile ? "100%" : SIDEBAR_WIDTH,
            flexShrink: 0,
            height: "100%",
            minHeight: 0,
            borderRight: isMobile
              ? "none"
              : "1px solid rgba(0,0,0,0.12)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
            <Sidebar
              currentUser={currentUser}
              setChatWith={handleSelectChat}
              onlineUsers={onlineUsers}
            />
          </Box>
        </Box>
      )}

      {/* Chat Area */}
      {showChatArea && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            height: "100%",
            minHeight: 0,
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          {chatWith ? (
            <ChatWindow
              currentUser={currentUser}
              chatWith={chatWith}
              socket={socket}
              isMobile={isMobile}
              onBack={handleBackToSidebar}
            />
          ) : (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                flex: 1,
                minHeight: 0,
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
                    background:
                      "linear-gradient(135deg, #1976d2 0%, #6a11cb 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Welcome
                  {currentUser?.name
                    ? `, ${currentUser.name}`
                    : ""}! 👋
                </Typography>

                <Typography
                  variant="h6"
                  sx={{
                    color: "text.secondary",
                    fontWeight: 400,
                    maxWidth: 420,
                  }}
                >
                  Select a conversation from the sidebar to start
                  chatting in real time
                </Typography>
              </Box>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}

export default ChatLayout;
