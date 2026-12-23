'use client';

import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

let app = null;
let auth = null;
let db = null;
let storage = null;
let googleProvider = null;

if (firebaseConfig.apiKey) {
  app = initializeApp(firebaseConfig);

  // Initialize Firebase Auth and set robust local persistence
  auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence).catch(error => {
    console.error("Failed to set auth persistence:", error);
  });

  db = getFirestore(app);
  storage = getStorage(app);
  googleProvider = new GoogleAuthProvider();
} else {
  console.warn("Firebase env vars (NEXT_PUBLIC_FIREBASE_*) are missing; auth and Firestore are disabled.");
}

export { app, auth, db, storage, googleProvider };
