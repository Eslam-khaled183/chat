// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAuOH9NOnUnyMAwbkO3FLw_bcDdwjOW_Ic",
  authDomain: "chat-26430.firebaseapp.com",
  projectId: "chat-26430",
  storageBucket: "chat-26430.firebasestorage.app",
  messagingSenderId: "1044573466733",
  appId: "1:1044573466733:web:636e791c6f6ebe25058f64"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// Export Auth service
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);