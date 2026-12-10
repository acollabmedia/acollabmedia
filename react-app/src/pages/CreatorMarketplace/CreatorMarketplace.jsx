import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import BrandShowcase from '../../components/home/BrandShowcase.jsx';
import WhyItWorks from '../../components/sections/WhyItWorks.jsx';
import HowItWorks from '../../components/sections/HowItWorks.jsx';
import USP from '../../components/sections/USP.jsx';
import PremiumCampaigns from '../../components/sections/PremiumCampaigns.jsx';
import Testimonials from '../../components/sections/Testimonials.jsx';
import FAQ from '../../components/sections/FAQ.jsx';
import Footer from '../../components/layout/Footer.jsx';
import acollalogo from '../../assets/acollalogo.png';
import CreatorSetupModal from '../../components/modals/CreatorSetupModal.jsx';
import './CreatorMarketplace.css';

export default function CreatorMarketplace() {
  const { currentUser, logout, openAuthModal } = useAuth();
  const navigate = useNavigate();
  const [isSetupModalOpen, setIsSetupModalOpen] = React.useState(false);

  useEffect(() => {
    if (!currentUser) {
      navigate('/');
      setTimeout(() => openAuthModal('creator'), 500);
    }
  }, [currentUser, navigate, openAuthModal]);

  // Reveal Animation Observer
  useEffect(() => {
    if (!currentUser) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    // Initial observer registration
    const initObserver = () => {
      const elements = document.querySelectorAll('[data-reveal]');
      elements.forEach((el) => observer.observe(el));
    };

    // Give DOM a small tick to mount children
    const timer = setTimeout(initObserver, 100);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  if (!currentUser) {
    return <div className="loader-screen" style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', color: 'white' }}>Loading...</div>;
  }

  return (
    <div className="marketplace-container">


      {/* Logged in Header */}
      <header className="marketplace-header">
        <div className="header-container">
          <Link to="/creator/marketplace" className="brand-logo" style={{ textDecoration: 'none' }}>
            <img src={acollalogo} alt="A Collab Media logo" style={{ height: 40, width: 'auto' }} />
            ACollab <em>Media</em>
          </Link>

          <nav className="header-actions">
            <button 
              className="brand-btn-primary" 
              style={{ padding: '8px 16px', fontSize: '0.9rem', marginRight: '16px' }}
              onClick={() => setIsSetupModalOpen(true)}
            >
              <i className="fas fa-pencil-alt" style={{ marginRight: '6px' }}></i> Setup Profile
            </button>
            <Link to="/creator/profile" className="user-profile-btn" title="View Profile">
              <div className="user-avatar-small">
                {currentUser.photoURL ? (
                  <img src={currentUser.photoURL} alt="Avatar" />
                ) : (
                  currentUser.email?.charAt(0).toUpperCase()
                )}
              </div>
            </Link>
          </nav>
        </div>
      </header>

      <BrandShowcase />

      {/* Problem Solution / Why it Works */}
      <WhyItWorks />

      {/* How it Works */}
      <HowItWorks />

      {/* Benefits / USP */}
      <USP />

      <div className="campaign-board-wrapper" style={{ marginTop: '0', paddingBottom: '3rem' }}>
        <PremiumCampaigns />
      </div>

      {/* Testimonials */}
      <Testimonials />

      {/* FAQ */}
      <FAQ />

      <Footer />

      <CreatorSetupModal 
        isOpen={isSetupModalOpen} 
        onClose={() => setIsSetupModalOpen(false)} 
        onSaveSuccess={(data) => console.log('Profile setup saved', data)}
      />
    </div>
  );
}
