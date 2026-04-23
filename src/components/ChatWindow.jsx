import { useEffect, useState, useRef } from "react";
import {
  AppBar,
  Box,
  // @ts-ignore
  // @ts-ignore
  IconButton,
  Paper,
  Toolbar,
  Typography,
  Avatar,
  // @ts-ignore
  // @ts-ignore
  Badge,
} from "@mui/material";
import Message from "./Message";
import InputBox from "./InputBox";
import {
  addDoc,
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";
// @ts-ignore
// @ts-ignore
import { ArrowBackIos } from "@mui/icons-material";
import FadeMenu from "./FadeMenu";

// @ts-ignore
// @ts-ignore
// @ts-ignore
function ChatWindow({ currentUser, chatWith}) {
  const [messages, setMessages] = useState([]);
  const [isBlockedByMe, setIsBlockedByMe] = useState(false);
  const [isBlockedByThem, setIsBlockedByThem] = useState(false);
  const scrollRef = useRef(null);
  const scrollFirst = useRef(null);
  const [isTyping, setisTyping] = useState(false);

  const isBlocked = isBlockedByMe || isBlockedByThem;

  const onFirstMessage = () => {
    // @ts-ignore
    scrollFirst.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    // @ts-ignore
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // مراقبة الحظر من قبلي
  useEffect(() => {
    if (!currentUser || !chatWith) return;
    const unsub = onSnapshot(doc(db, "users", currentUser.uid), (doc) => {
      setIsBlockedByMe(
        doc.data()?.blockedUsers?.includes(chatWith.uid) || false,
      );
    });
    return () => unsub();
  }, [currentUser.uid, chatWith.uid]);

  // مراقبة الحظر من قبل الطرف الآخر
  useEffect(() => {
    if (!currentUser || !chatWith) return;
      const unsub = onSnapshot(doc(db, "users", chatWith.uid), (d) => {
        setIsBlockedByThem(
          d.data()?.blockedUsers?.includes(currentUser.uid) || false,
        );

        // مراقبه هو بيكتبلي انا ؟
        if (d.data()?.typingWith == currentUser.uid) {
          setisTyping(true);
        } else {
          setisTyping(false);
        }
      });
    return () => unsub();
  }, [currentUser.uid, chatWith.uid]);

  // @ts-ignore
  const sendMessage = async (msgText) => {
    if (isBlocked) {
      alert("لا يمكنك إرسال رسائل بسبب وجود حظر.");
      return;
    }
    await addDoc(collection(db, "messages"), {
      text: msgText,
      senderId: currentUser.uid,
      receiverId: chatWith.uid,
      status: "sent",
      createdAt: new Date(),
    });
  };

  useEffect(() => {
    if (!currentUser || !chatWith) return;

    // 1. تحديد الاستعلام (إيه البيانات اللي عاوزينها)
    const q = query(
      collection(db, "messages"),
      where("senderId", "in", [currentUser.uid, chatWith.uid]),
      where("receiverId", "in", [currentUser.uid, chatWith.uid]),
      orderBy("createdAt", "asc"),
    );

    // 2. فتح "عين" (Listener) على الداتابيز
    const unsubscribe = onSnapshot(q, (snapshot) => {
      // بنلف على كل المستندات ونطلع الداتا بتاعتها في مصفوفة
      const msgs = snapshot.docs.map((doc) => {
        return {
          id: doc.id, // 🔥 مهم
          ...doc.data(),
        };
      });

      // بنحدث الحالة بالرسايل الجديدة
      // @ts-ignore
      setMessages(msgs);

      msgs.forEach((msg) => {
        // لو الرسالة مبعوتة ليا، وأنا فاتح الشات، وحالتها لسه مش seen
        // @ts-ignore
        if (msg.receiverId === currentUser.uid && msg.status !== "seen") {
          const msgRef = doc(db, "messages", msg.id);
          updateDoc(msgRef, {
            status: "seen",
          }).catch((err) => console.error("Error updating seen status:", err));
        }
      });
    });

    // 3. قفل "العين" لما نخرج من الصفحة
    return () => unsubscribe();
  }, [currentUser, chatWith]);

  if (!chatWith)
    return (
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography>اختر مستخدماً لبدء المحادثة</Typography>
      </Box>
    );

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
      <AppBar
        position="static"
        elevation={0}
        sx={{ bgcolor: "background.paper", borderBottom: "1px solid #e0e0e0" }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Avatar
              sx={{
                bgcolor: isBlockedByMe || isBlockedByThem ? "#ccc" : "#1976d2",
              }}
            >
              {chatWith.name[0].toUpperCase()}
            </Avatar>
            <Box sx={{ ml: 1 }}>
              <Typography sx={{ color: "text.primary" }} fontWeight="bold">
                {chatWith?.name}
              </Typography>

              {/* 3. إظهار كلمة يكتب الآن */}
              {isTyping && (
                <Typography
                  variant="caption"
                  sx={{
                    color: "success.main",
                    fontWeight: "bold",
                    display: "block",
                  }}
                >
                ...يكتب الآن
                </Typography>
              )}

              {/* <Typography sx={{ color: chatWith?.isOnline ? "#44b700" :"#bdbdbd" }} >
                {chatWith?.isOnline ? "متصل الان" :"غير متصل"}
              </Typography> */}
            </Box>
          </Box>
          <FadeMenu
            onFirstMessage={onFirstMessage}
            currentUser={currentUser}
            chatWith={chatWith}
            isBlockedByMe={isBlockedByMe}
          />
        </Toolbar>
      </AppBar>

      <Paper
        elevation={0}
        sx={{
          flex: 1,
          p: 2,
          overflowY: "auto",
          bgcolor: "background.paper",
          // --- بداية تعديل الـ Scrollbar ---
          "&::-webkit-scrollbar": {
            width: "6px", // عرض الشريط
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "transparent", // خلفية المسار
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: (theme) =>
              theme.palette.mode === "dark" ? "#555" : "#ccc", // لون المقبض حسب المود
            borderRadius: "10px", // جعل الحواف دائرية
          },
          "&::-webkit-scrollbar-thumb:hover": {
            backgroundColor: (theme) =>
              theme.palette.mode === "dark" ? "#777" : "#aaa", // لونه لما تقف عليه بالمؤشر
          },
          // --- نهاية تعديل الـ Scrollbar ---
        }}
      >
        <div ref={scrollFirst} />
        {messages.map((msg, index) => (
          <Message key={index} message={msg} currentUser={currentUser} />
        ))}
        <div ref={scrollRef} />
      </Paper>

      {isBlocked ? (
        <Box sx={{ p: 2, textAlign: "center", bgcolor: "#f1f1f1" }}>
          <Typography color="error">
            {isBlockedByMe
              ? "لقد قمت بحظر هذا المستخدم"
              : "هذا المستخدم قام بحظرك"}
          </Typography>
        </Box>
      ) : (
        <Box
          sx={{
            p: 2,
            bgcolor: "background.paper",
            borderTop: "1px solid #e0e0e0",
          }}
        >
          <InputBox
            sendMessage={sendMessage}
            currentUser={currentUser}
            chatWith={chatWith}
          />
        </Box>
      )}
    </Box>
  );
}
export default ChatWindow;
