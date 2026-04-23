
import { Box } from "@mui/material";
import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import { auth, db } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, updateDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import NotFound from "../components/NotFound";
import { div } from "framer-motion/client";

// @ts-ignore
function ChatLayout({currentUser,setCurrentUser,chatWith,setChatWith}) {
  const navigate =   useNavigate()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async(user) => {
      if (user) {
        const useRef = doc(db,"users",user.uid)
        await updateDoc(useRef,{
          isOnline: true
        })
        setCurrentUser({
          uid: user.uid,
          name: user.displayName || user.email,
        });
      } else {
        setCurrentUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  if (!currentUser) return <div>loading.....</div>
  if (!currentUser) return <NotFound/>

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      {/* Sidebar */}
      
      <Sidebar currentUser={currentUser} setChatWith={setChatWith}  />

      {/* Chat */}
      <Box sx={{display:"flex", flexDirection:"column" ,flex: 1 }}>
        {chatWith ? (
          <ChatWindow currentUser={currentUser} chatWith={chatWith}  />
        ) : (
          // <h3 style={{ padding: "20px" }}>اختار حد من الشمال 👈</h3>
          <img src="/images/chatImage2.jpg" style={{height:"100vh",width:"80vw"}}/>
        )}
      </Box>
    </Box>
  );
}

export default ChatLayout;