
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// Firebase Configuration for Project: appisj
const firebaseConfig = {
  apiKey: "AIzaSyD6Zejb5HsXOG-_CZVT6zH4xYMQ5gp_7qw",
  authDomain: "appisj.firebaseapp.com",
  projectId: "appisj",
  storageBucket: "appisj.firebasestorage.app",
  messagingSenderId: "871941397067",
  appId: "1:871941397067:web:82122b7fc7a93ec7f04bce",
  measurementId: "G-DS7RKK2ZBT"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Export Services for use in storageService.ts and other components
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);
