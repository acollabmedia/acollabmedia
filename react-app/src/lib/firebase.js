import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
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
  console.warn("Firebase env vars (VITE_FIREBASE_*) are missing; auth and Firestore are disabled.");
}

export { app, auth, db, storage, googleProvider };
