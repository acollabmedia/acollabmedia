import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalInitialTab, setAuthModalInitialTab] = useState('creator');

  function openAuthModal(tab = 'creator') {
    setAuthModalInitialTab(tab);
    setIsAuthModalOpen(true);
  }

  function closeAuthModal() {
    setIsAuthModalOpen(false);
  }

  // Sign up with email and password
  async function signup(email, password, role) {
    if (!auth) throw new Error('Firebase is not configured.');
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Save detailed profile to Firestore
    try {
      await setDoc(doc(db, 'users', user.uid), { 
        role,
        email: user.email,
        displayName: user.displayName || '',
        photoURL: user.photoURL || '',
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error saving user role to Firestore:', error);
    }
    setUserRole(role);
    return user;
  }

  // Login with email and password
  async function login(email, password) {
    if (!auth) throw new Error('Firebase is not configured.');
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Update lastLogin timestamp
    try {
      await setDoc(doc(db, 'users', user.uid), {
        lastLogin: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      console.error('Error updating last login:', error);
    }
    
    return userCredential;
  }

  // Login with Google
  async function loginWithGoogle(role = 'creator') {
    if (!auth) throw new Error('Firebase is not configured.');
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    try {
      // Check if user already exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        // New user, save their full profile and selected role
        await setDoc(doc(db, 'users', user.uid), { 
          role,
          email: user.email,
          displayName: user.displayName || '',
          photoURL: user.photoURL || '',
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString()
        });
        setUserRole(role);
      } else {
        // Existing user, load their role and update lastLogin
        await setDoc(doc(db, 'users', user.uid), {
          lastLogin: new Date().toISOString()
        }, { merge: true });
        setUserRole(userDoc.data().role);
      }
    } catch (error) {
      console.error('Error with Google Login Firestore sync:', error);
      setUserRole(role); // Fallback to selected role
    }
    
    return user;
  }

  // Logout
  function logout() {
    setUserRole(null);
    if (!auth) return Promise.resolve();
    return signOut(auth);
  }

  // Listen to auth state changes
  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    let unsubDoc = null;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (typeof unsubDoc === 'function') {
        unsubDoc();
        unsubDoc = null;
      }
      
      if (user) {
        // Fetch user role and premium status from Firestore in realtime
        unsubDoc = onSnapshot(doc(db, 'users', user.uid), (userDoc) => {
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUserRole(data.role || 'creator');
            setIsPremium(Boolean(data.isPremium));
          } else {
            // Document missing, default to creator
            setUserRole('creator');
            setIsPremium(false);
          }
          setLoading(false);
        }, (error) => {
          console.error("Error fetching user data from Firestore:", error);
          setUserRole('creator');
          setIsPremium(false);
          setLoading(false);
        });
      } else {
        setUserRole(null);
        setIsPremium(false);
        setLoading(false);
      }
    });

    return () => {
      unsubscribe();
      if (typeof unsubDoc === 'function') unsubDoc();
    };
  }, []);

  const value = {
    currentUser,
    userRole,
    isPremium,
    signup,
    login,
    loginWithGoogle,
    logout,
    isAuthModalOpen,
    authModalInitialTab,
    openAuthModal,
    closeAuthModal
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', color: 'white', fontSize: '1.2rem' }}>
          Loading your session...
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}
