import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

export const firebaseConfig = {
  apiKey: "AIzaSyAe5I8zbxkSbsAXFAKKN01qxDR4e0E4mgQ",
  authDomain: "cashflow-e57bf.firebaseapp.com",
  projectId: "cashflow-e57bf",
  storageBucket: "cashflow-e57bf.firebasestorage.app",
  messagingSenderId: "803440544914",
  appId: "1:803440544914:web:9cdbc67d86d6f3eb572a4b",
  measurementId: "G-LE3S6ES0JN"
};

// Initialize Firebase
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const auth = getAuth(app);
