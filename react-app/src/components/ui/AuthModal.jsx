'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function AuthModal() {
  const {
    isAuthModalOpen,
    closeAuthModal,
    authModalInitialTab,
    login,
    signup,
    loginWithGoogle
  } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState('creator');
  const [mode, setMode] = useState('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync the local tab state when the modal opens with a specific initial tab
  useEffect(() => {
    if (isAuthModalOpen && authModalInitialTab) {
      setTab(authModalInitialTab);
      // Reset state on open
      setEmail('');
      setPassword('');
      setError('');
      setLoading(false);
      setMode('signup');
    }
  }, [isAuthModalOpen, authModalInitialTab]);

  if (!isAuthModalOpen) return null;

  const getFriendlyErrorMessage = (error) => {
    const code = error.code;
    if (!code) return 'An unexpected error occurred. Please try again.';

    switch (code) {
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/user-disabled':
        return 'This account has been disabled.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        // Prevent user enumeration by giving generic response
        return 'Invalid email or password.';
      case 'auth/email-already-in-use':
        return 'This email is already registered. Please sign in instead.';
      case 'auth/weak-password':
        return 'Password is too weak. Please use at least 6 characters.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your connection.';
      default:
        return 'Authentication failed. Please try again.';
    }
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (password.length < 6) {
          setError('Password must be at least 6 characters long.');
          setLoading(false);
          return;
        }
        await signup(email, password, tab);
        closeAuthModal();
        router.push(tab === 'creator' ? '/creator/marketplace' : '/brand/dashboard');
      } else {
        const userCred = await login(email, password);
        const userDoc = await getDoc(doc(db, 'users', userCred.user.uid));
        const actualRole = userDoc.exists() ? userDoc.data().role : 'creator';
        closeAuthModal();
        router.push(actualRole === 'brand' ? '/brand/dashboard' : '/creator/marketplace');
      }
    } catch (err) {
      console.error(err);
      setError(getFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError('');
    setLoading(true);
    try {
      const user = await loginWithGoogle(tab); // pass the current selected tab (role)
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const actualRole = userDoc.exists() ? userDoc.data().role : tab;
      closeAuthModal();
      router.push(actualRole === 'brand' ? '/brand/dashboard' : '/creator/marketplace');
    } catch (err) {
      console.error(err);
      setError(getFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-modal-overlay" onClick={closeAuthModal}>
      <div className="auth-modal" onClick={e => e.stopPropagation()}>
        <button className="auth-modal-close" onClick={closeAuthModal}>
          <i className="fas fa-times"></i>
        </button>
        
        <div className="auth-modal-header">
          <h2>{mode === 'signup' ? 'Create an Account' : 'Welcome Back'}</h2>
          <p>
            {mode === 'signup' 
              ? 'Join the premier marketplace for creators and brands.' 
              : 'Sign in to access your dashboard and campaigns.'}
          </p>
        </div>

        {mode === 'signup' && (
          <div className="auth-role-tabs">
            <button 
              className={`auth-tab ${tab === 'creator' ? 'active' : ''}`}
              onClick={() => setTab('creator')}
            >
              <i className="fas fa-user"></i> I am a Creator
            </button>
            <button 
              className={`auth-tab ${tab === 'brand' ? 'active' : ''}`}
              onClick={() => setTab('brand')}
            >
              <i className="fas fa-building"></i> I am a Brand
            </button>
          </div>
        )}

        {error && <div className="auth-error"><i className="fas fa-exclamation-circle"></i> {error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-input-group">
            <label>Email Address</label>
            <input 
              type="email" 
              required 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="you@example.com"
            />
          </div>
          <div className="auth-input-group">
            <label>Password</label>
            <input 
              type="password" 
              required 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="••••••••"
            />
          </div>
          
          <button disabled={loading} type="submit" className="btn btn-primary auth-submit">
            {loading ? 'Processing...' : (mode === 'signup' ? 'Sign Up' : 'Sign In')}
          </button>
        </form>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <button 
          disabled={loading} 
          onClick={handleGoogleLogin} 
          className="btn btn-secondary auth-google-btn"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" />
          Continue with Google
        </button>

        <div className="auth-footer">
          {mode === 'signup' ? (
            <>Already have an account? <span onClick={() => setMode('login')}>Sign in</span></>
          ) : (
            <>Don't have an account? <span onClick={() => setMode('signup')}>Sign up</span></>
          )}
        </div>
      </div>
    </div>
  );
}
