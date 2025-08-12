// src/firebase.js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
//   apiKey: 'YOUR_API_KEY',
//   authDomain: 'YOUR_DOMAIN',
//   projectId: 'YOUR_PROJECT_ID',
//   // ... rest from Firebase console

apiKey: "AIzaSyClvlXLO_BzRUArHvYyx4H7WZvL-BXAVIM",
  authDomain: "mini-canva-33ad8.firebaseapp.com",
  projectId: "mini-canva-33ad8",
  storageBucket: "mini-canva-33ad8.firebasestorage.app",
  messagingSenderId: "969341493040",
  appId: "1:969341493040:web:f0dadb56fa191752e0b2f5",
  measurementId: "G-H6Y6H7KQJZ"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
