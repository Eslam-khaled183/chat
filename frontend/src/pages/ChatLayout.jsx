// @ts-nocheck
import { Box } from "@mui/material";
import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import { useNavigate } from "react-router-dom";
import API from "../api/Axios";
import io from "socket.io-client";

function ChatLayout({ currentUser, setCurrentUser, chatWith, setChatWith }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    const checkAuth = async () => {
      if (!localStorage.getItem("token")) { navigate("/login"); return; }
      try {
        const response = await API.get("/auth/me");
        // 🎯 الباك إند بقى نضيف، بنخزن اليوزر عل طول ببساطة
        setCurrentUser(response.data);
      } catch (error) {
        localStorage.removeItem("token");
        navigate("/login");
      } finally { setLoading(false); }
    };
    checkAuth();
  }, []);

  useEffect(() => {
    if (!currentUser?._id) return;

    const newSocket = io("http://localhost:5000", {
      query: { userId: currentUser._id },
      transports: ["websocket"]
    });
    
    setSocket(newSocket);
    newSocket.on("getOnlineUsers", (users) => setOnlineUsers(users));

    return () => newSocket.close();
  }, [currentUser]);

  if (loading) return <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}> Loading...</Box>;

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      <Sidebar currentUser={currentUser} setChatWith={setChatWith} onlineUsers={onlineUsers} />
      <Box sx={{ display: "flex", flexDirection: "column", flex: 1 }}>
        {chatWith ? (
          <ChatWindow currentUser={currentUser} chatWith={chatWith} socket={socket} />
        ) : (
          <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", bgcolor: "#f5f7fb" }}>
            <img src="/images/chatImage2.jpg" style={{ maxHeight: "80vh", maxWidth: "100%" }} alt="Select chat" />
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default ChatLayout;