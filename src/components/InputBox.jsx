// @ts-nocheck
import React, { useRef, useState } from "react";
import { Box, TextField, Button } from "@mui/material";
import { db } from "../firebase";
import { updateDoc ,doc} from "firebase/firestore";

function InputBox({ sendMessage,currentUser,chatWith }) {
  const [message, setMessage] = useState("");
  const typingTimeoutRef = useRef(null); // المخزن اللي بخزن فيه العداد
 
   // put friend id in my table 
  const updateTypingStatus = async (isTyping) => {
    if(!currentUser || !chatWith) return;
    const userRef = doc(db,"users",currentUser.uid)
    try{
      await updateDoc(userRef, {
        typingWith: isTyping ? chatWith.uid : null
      })
    }catch(error){
      console.log(error);
    }
  }

  const handleSend = () => {
    if (!message) return;
    sendMessage(message);
    setMessage("");
    updateTypingStatus(false)
    if(typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
  };

  const handelKeyDown = (e) => {
    if(e.key == "Enter"){
      handleSend();
      return;
    }

    updateTypingStatus(true);

    // لو بطل يلمس الكيبورد لـ 3 ثواني، نمسح الحالة
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    typingTimeoutRef.current = setTimeout(() => {
      updateTypingStatus(false);
    }, 2000);
  }

  return (
    <Box sx={{ display: "flex", p: 1, gap: 1 }}>
      <TextField
        fullWidth
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message..."
        autoComplete="off"
        onKeyDown={handelKeyDown}
      />
      <Button variant="contained" onClick={handleSend}>
        Send
      </Button>
    </Box>
  );
}

export default InputBox;
