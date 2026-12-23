'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import './BrandCreators.css';

const acollalogo = '/logo.webp';

export default function BrandCreators() {
  const { currentUser, userRole } = useAuth();
  const router = useRouter();
  const [requestedCreators, setRequestedCreators] = useState({});
  const [loadingIds, setLoadingIds] = useState({});
  const [liveCreators, setLiveCreators] = useState([]);
  const [isLoadingCreators, setIsLoadingCreators] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
      return;
    }
    if (userRole && userRole !== 'brand') {
      router.push('/creator/marketplace');
      return;
    }

    const fetchCreators = async () => {
      try {
        const snap = await getDocs(collection(db, 'creators'));
        const loaded = [];
        snap.forEach(doc => {
          const data = doc.data();
          if (data.instagramData) {
            loaded.push({ id: doc.id, ...data });
          }
        });
        setLiveCreators(loaded);
      } catch (err) {
        console.error("Failed to load creators", err);
      } finally {
        setIsLoadingCreators(false);
      }
    };
    fetchCreators();

  }, [currentUser, userRole, router]);

  const formatNumber = (num) => {
    if (!num) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString();
  };

  const handleHireRequest = async (creator) => {
    setLoadingIds(prev => ({ ...prev, [creator.name]: true }));
    
    try {
      await addDoc(collection(db, 'hiringRequests'), {
        brandUid: currentUser.uid,
        creatorName: creator.name,
        creatorCategory: creator.category,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      
      setRequestedCreators(prev => ({ ...prev, [creator.name]: true }));
    } catch (err) {
      console.error("Error sending hiring request:", err);
      alert("Failed to send request. Please try again.");
    } finally {
      setLoadingIds(prev => ({ ...prev, [creator.name]: false }));
    }
  };

  return (
    <div className="brand-creators-page">
      <header className="brand-header">
        <div className="brand-header-inner">
          <Link href="/" className="brand-logo" style={{ textDecoration: 'none', color: '#fff', fontSize: '1.2rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src={acollalogo} alt="A Collab Media logo" style={{ height: 32, width: 'auto' }} />
            ACollab Media
          </Link>
          <div className="header-actions">
            <Link href="/brand/dashboard" className="btn-back-text">
              <i className="fa-solid fa-gauge"></i> Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="brand-creators-main">
        <Link href="/brand/dashboard" className="back-link">
          <i className="fa-solid fa-arrow-left"></i> Dashboard
        </Link>
        
        <div className="dashboard-header-row">
          <div>
            <h2>Verified Creators</h2>
            <p>Browse our vetted network of high-performing creators and send direct hiring requests.</p>
          </div>
        </div>

        <div className="creators-grid">
          {isLoadingCreators ? (
            <div style={{ padding: '80px 0', textAlign: 'center', color: '#a3a093', width: '100%', gridColumn: '1 / -1' }}>
              <i className="fas fa-spinner fa-spin fa-2x" style={{ marginBottom: '16px' }}></i>
              <p>Fetching verified creators...</p>
            </div>
          ) : liveCreators.length === 0 ? (
            <div style={{ padding: '80px 0', textAlign: 'center', color: '#a3a093', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '20px', width: '100%', gridColumn: '1 / -1' }}>
              <i className="fas fa-users-slash fa-3x" style={{ marginBottom: '16px', opacity: 0.5 }}></i>
              <h3>No Creators Available</h3>
              <p>There are no creators with linked Instagram profiles yet.</p>
            </div>
          ) : (
            liveCreators.map((creatorDoc, idx) => {
              const ig = creatorDoc.instagramData;
              const safeName = ig.full_name || ig.username || 'Creator';
              const safeImage = ig.profile_pic_url_hd || ig.profile_pic_url;
              const safeCategory = ig.category || 'Lifestyle';
              
              const isRequested = requestedCreators[safeName];
              const isLoading = loadingIds[safeName];

              return (
                <div key={idx} className="creator-showcase-card">
                  <div className="creator-badge-top">
                    <div className="badge-icon">
                      <i className="fa-solid fa-a"></i>
                    </div> 
                    A Collab Media
                  </div>

                  <img src={safeImage} alt={safeName} className="creator-bg-image" onError={e => e.target.style.display = 'none'} />
                  
                  <div className="creator-overlay">
                    <h3 className="creator-name">
                      {safeName} {ig.is_verified && <i className="fa-solid fa-circle-check verify-icon"></i>}
                    </h3>
                    
                    <div className="creator-metrics-pills">
                      <span className="pill">{formatNumber(ig.followers)} REACH</span>
                      <span className="pill">{safeCategory.toUpperCase()}</span>
                    </div>

                    <div className="creator-overlay-action">
                      <button 
                        className={`btn-hire-overlay ${isRequested ? 'success' : ''}`}
                        onClick={() => handleHireRequest({ name: safeName, category: safeCategory })}
                        disabled={isRequested || isLoading}
                      >
                        {isLoading ? (
                          'Sending...'
                        ) : isRequested ? (
                          <><i className="fa-solid fa-check"></i> Request Sent</>
                        ) : (
                          <><i className="fa-solid fa-handshake"></i> Send Hiring Request</>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
