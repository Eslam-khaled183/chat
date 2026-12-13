
// @ts-nocheck
import { AppBar, Avatar, Box, Paper, Toolbar, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import API from "../api/axios";
import FadeMenu from "./FadeMenu";
import InputBox from "./InputBox";
import Message from "./Message";

function ChatWindow({ currentUser, chatWith, socket }) {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isBlockedByMe, setIsBlockedByMe] = useState(false);
  const [isBlockedByHim, setIsBlockedByHim] = useState(false);

  const scrollRef = useRef(null);
  const scrollFirst = useRef(null);

  const onFirstMessage = () =>
    scrollFirst.current?.scrollIntoView({ behavior: "smooth" });

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 1. Check if I blocked this user
  useEffect(() => {
    if (currentUser?.blockedUsers && chatWith?._id) {
      const isBlocked = currentUser.blockedUsers.includes(chatWith._id);
      setIsBlockedByMe(isBlocked);
    } else {
      setIsBlockedByMe(false);
    }
  }, [chatWith, currentUser]);

  // 2. Check if the other user blocked me
  useEffect(() => {
    const checkInitialBlockStatus = async () => {
      try {
        const response = await API.get(`/users/profile/${chatWith._id}`);

        if (response.data) {
          setIsBlockedByHim(response.data.isBlockedMe);
        }
      } catch (error) {
        console.error("Error checking block status from DB:", error);
      }
    };

    if (chatWith?._id) checkInitialBlockStatus();
  }, [chatWith]);

  // 3. Fetch messages and handle socket events
  useEffect(() => {
    if (!currentUser?._id || !chatWith?._id) return;

    const fetchMessages = async () => {
      try {
        const response = await API.get(`/messages/${chatWith._id}`);
        setMessages(response.data);

        if (socket) {
          socket.emit("markAsSeen", {
            senderId: chatWith._id,
            receiverId: currentUser._id,
          });
        }
      } catch (error) {
        console.error("Error fetching chat messages:", error);
      }
    };

    fetchMessages();

    if (socket) {
      // receive new message
      socket.on("newMessage", (newMessage) => {
        const isFromCurrentChat =
          (newMessage.senderId === currentUser._id &&
            newMessage.receiverId === chatWith._id) ||
          (newMessage.senderId === chatWith._id &&
            newMessage.receiverId === currentUser._id);

        if (isFromCurrentChat) {
          setMessages((prev) => [...prev, newMessage]);

          if (newMessage.receiverId === currentUser._id) {
            socket.emit("markAsSeen", {
              senderId: chatWith._id,
              receiverId: currentUser._id,
            });
          }
        }
      });

      // receive seen status
      socket.on("messagesSeen", ({ receiverId }) => {
        if (receiverId === chatWith._id) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.senderId === currentUser._id
                ? { ...msg, seen: true }
                : msg
            )
          );
        }
      });

      // receive typing status
      socket.on("userTyping", ({ senderId, typing }) => {
        if (senderId === chatWith._id) {
          setIsTyping(typing);
        }
      });

      // receive block notification
      socket.on("userBlockedYou", ({ blockedBy }) => {
        if (blockedBy === chatWith._id) {
          setIsBlockedByHim(true);
        }
      });

      // receive unblock notification
      socket.on("userUnblockedYou", ({ unblockedBy }) => {
        if (unblockedBy === chatWith._id) {
          setIsBlockedByHim(false);
        }
      });
    }

    // Cleanup socket listeners on unmount or when dependencies change
    return () => {
      if (socket) {
        socket.off("newMessage");
        socket.off("messagesSeen");
        socket.off("userTyping");
        socket.off("userBlockedYou");
        socket.off("userUnblockedYou");
      }
    };
  }, [currentUser, chatWith, socket]);

  // 4. Send message
  const sendMessage = async (msgText) => {
    try {
      const response = await API.post(`/messages/send/${chatWith._id}`, {
        text: msgText,
      });

      setMessages((prev) => [...prev, response.data]);
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const displayName = chatWith?.username || chatWith?.name || "User";

  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        bgcolor: "#f5f7fb",
      }}
    >
      {/* Header */}
      <AppBar
        position="static"
        elevation={0}
        sx={{
          bgcolor: "background.paper",
          borderBottom: "1px solid #e0e0e0",
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#1976d2" }}>
              {displayName[0].toUpperCase()}
            </Avatar>

            <Box sx={{ ml: 1 }}>
              <Typography sx={{ color: "text.primary" }} fontWeight="bold">
                {displayName}
              </Typography>

              {isTyping && (
                <Typography
                  variant="caption"
                  sx={{
                    color: "success.main",
                    fontWeight: "bold",
                    display: "block",
                  }}
                >
                  typing...
                </Typography>
              )}
            </Box>
          </Box>

          <FadeMenu
            onFirstMessage={onFirstMessage}
            currentUser={currentUser}
            chatWith={chatWith}
            isBlockedByMe={isBlockedByMe}
            setIsBlockedByMe={setIsBlockedByMe}
            socket={socket}
          />
        </Toolbar>
      </AppBar>

      {/* Messages */}
      <Paper
        elevation={0}
        sx={{
          flex: 1,
          p: 2,
          overflowY: "auto",
          bgcolor: "background.paper",
        }}
      >
        <div ref={scrollFirst} />

        {messages.map((msg, index) => (
          <Message
            key={msg._id || index}
            message={msg}
            currentUser={currentUser}
          />
        ))}

        <div ref={scrollRef} />
      </Paper>

      {/* Input */}
      <Box
        sx={{
          p: 2,
          bgcolor: "background.paper",
          borderTop: "1px solid #e0e0e0",
        }}
      >
        {!isBlockedByMe && !isBlockedByHim ? (
          <InputBox
            sendMessage={sendMessage}
            currentUser={currentUser}
            chatWith={chatWith}
            socket={socket}
          />
        ) : (
          <Typography
            variant="body2"
            sx={{
              color: "error.main",
              textAlign: "center",
              fontWeight: "bold",
              py: 1,
            }}
          >
            {isBlockedByMe
              ? "This user is blocked by you 🚫"
              : "You cannot send messages to this user 🚫"}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

export default ChatWindow;
