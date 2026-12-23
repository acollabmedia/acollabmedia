'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { db } from '../../lib/firebase.js';
import { doc, getDoc, setDoc, updateDoc, deleteField } from 'firebase/firestore';
import './CreatorProfile.css';

export default function CreatorProfile() {
  const { currentUser, logout } = useAuth();
  const router = useRouter();

  const [igUsernameInput, setIgUsernameInput] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshLoading, setRefreshLoading] = useState(false);
  const [error, setError] = useState(null);
  const [igData, setIgData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const [profileData, setProfileData] = useState({
    displayName: '',
    location: '',
    primaryNiche: '',
    skills: [],
    portfolioImages: ['', '', '', ''],
    bioText: ''
  });


  useEffect(() => {
    if (!currentUser) {
      router.push('/');
    } else {
      const fetchUserData = async () => {
        try {
          const userDocRef = doc(db, 'creators', currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            if (data.instagramData) {
              setIgData(data.instagramData);
              setIsConnected(true);
            }
            if (data.profileData) {
              setProfileData(data.profileData);
            }
          }
        } catch (err) {
          console.error('Failed to load user data from Firestore:', err);
        } finally {
          setLoading(false);
        }
      };
      fetchUserData();
    }
  }, [currentUser, router]);

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const handleConnectInstagram = async (e) => {
    e.preventDefault();
    if (!igUsernameInput) return;
    const cleanUsername = igUsernameInput.replace('@', '').trim();
    if (!cleanUsername) return;

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`https://instagram-profile1.p.rapidapi.com/getprofile/${cleanUsername}`, {
        method: 'GET',
        headers: {
          'x-rapidapi-host': 'instagram-profile1.p.rapidapi.com',
          'x-rapidapi-key': 'a49c967f4cmsh48f64c6faf4c250p1f4f6cjsnafd656d0e7e6'
        }
      });
      if (!response.ok) throw new Error('Profile not found or API limits exceeded.');
      const text = await response.text();
      let data;
      try { data = JSON.parse(text); } catch { throw new Error('Invalid response from the API.'); }

      if (data && data.username) {
        setIgData(data);
        setIsConnected(true);
        const userDocRef = doc(db, 'creators', currentUser.uid);
        await setDoc(userDocRef, { instagramData: data }, { merge: true });
      } else {
        setError(data?.message || 'Profile not found. Please check the username.');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to connect to Instagram.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshInstagram = async () => {
    if (!igData || !igData.username) return;
    setRefreshLoading(true);
    try {
      const response = await fetch(`https://instagram-profile1.p.rapidapi.com/getprofile/${igData.username}`, {
        method: 'GET',
        headers: {
          'x-rapidapi-host': 'instagram-profile1.p.rapidapi.com',
          'x-rapidapi-key': 'a49c967f4cmsh48f64c6faf4c250p1f4f6cjsnafd656d0e7e6'
        }
      });
      if (!response.ok) throw new Error('Refresh limit exceeded or profile unavailable.');
      const text = await response.text();
      const data = JSON.parse(text);
      if (data && data.username) {
        setIgData(data);
        const userDocRef = doc(db, 'creators', currentUser.uid);
        await setDoc(userDocRef, { instagramData: data }, { merge: true });
      }
    } catch (err) {
      console.error('Failed to refresh Instagram stats', err);
    } finally {
      setRefreshLoading(false);
    }
  };

  const handleDisconnectInstagram = async () => {
    if (window.confirm("Are you sure you want to disconnect your Instagram account? This will remove all your Instagram data from your profile.")) {
      try {
        const userDocRef = doc(db, 'creators', currentUser.uid);
        await updateDoc(userDocRef, {
          instagramData: deleteField()
        });
        setIgData(null);
        setIsConnected(false);
        setIgUsernameInput('');
      } catch (err) {
        console.error("Failed to disconnect Instagram", err);
        alert("Failed to disconnect Instagram account.");
      }
    }
  };

  const formatNumber = (num) => {
    if (!num) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString();
  };

  // Estimate engagement rate from igData if available
  const estimatedEngagement = igData
    ? ((igData.followers > 0)
      ? ((igData.media_count > 0 ? (igData.followers * 0.032) : 0)).toFixed(1)
      : '—')
    : '—';

  // Ratio of following to followers (shows authenticity)
  const ffRatio = igData && igData.followers
    ? (igData.following / igData.followers).toFixed(2)
    : '—';

  if (!currentUser) return null;

  return (
    <div className="cp-root">
      {/* Background */}
      <div className="cp-bg" aria-hidden="true">
        <div className="cp-orb cp-orb-a" />
        <div className="cp-orb cp-orb-b" />
        <div className="cp-grid" />
      </div>

      {/* Topbar */}
      <header className="cp-topbar">
        <Link href="/creator/marketplace" className="cp-logo">
          <div className="cp-logo-mark">A</div>
          <span>ACollab <em>Media</em></span>
        </Link>
        <nav className="cp-nav-links">
          <Link href="/creator/marketplace"><i className="fas fa-store" /> Marketplace</Link>
        </nav>
        <button className="cp-logout-btn" onClick={handleLogout} title="Log out">
          <i className="fas fa-sign-out-alt" />
          <span>Log out</span>
        </button>
      </header>

      {/* Connect Instagram overlay */}
      {!isConnected && (
        <div className="cp-ig-overlay">
          <div className="cp-ig-modal">
            <div className="cp-ig-icon-wrap">
              <i className="fab fa-instagram" />
            </div>
            <h2>Connect Instagram</h2>
            <p>Link your Instagram account to verify your identity, pull live analytics, and show brands your authentic reach.</p>
            <form onSubmit={handleConnectInstagram} className="cp-ig-form">
              <div className="cp-ig-input-wrap">
                <span className="cp-ig-at">@</span>
                <input
                  type="text"
                  placeholder="your.username"
                  value={igUsernameInput}
                  onChange={(e) => setIgUsernameInput(e.target.value)}
                  required
                />
              </div>
              {error && <p className="cp-ig-error"><i className="fas fa-exclamation-circle" /> {error}</p>}
              <button type="submit" disabled={loading} className="cp-ig-submit">
                {loading
                  ? <><i className="fas fa-circle-notch fa-spin" /> Connecting…</>
                  : <><i className="fab fa-instagram" /> Connect Account</>}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Main */}
      <main className="cp-main">
        <div className={`cp-content ${!isConnected ? 'cp-blurred' : ''}`}>

          {/* ── HERO CARD ── */}
          <div className="cp-hero-card">
            {/* Banner */}
            <div className="cp-banner">
              <div className="cp-banner-orb cp-banner-orb-1" />
              <div className="cp-banner-orb cp-banner-orb-2" />
              {/* Verification badge inside banner */}
              {igData?.is_verified && (
                <div className="cp-verified-banner-badge">
                  <i className="fas fa-check" /> Verified Account
                </div>
              )}
            </div>

            {/* Profile identity row */}
            <div className="cp-identity-row">
              {/* Avatar */}
              <div className="cp-avatar-wrap" style={{ position: 'relative' }}>
                <div className="cp-avatar">
                  {profileData?.profilePhoto ? (
                    <img
                      src={profileData.profilePhoto}
                      alt=""
                      referrerPolicy="no-referrer"
                      onError={(e) => e.target.style.display = 'none'}
                    />
                  ) : (igData?.profile_pic_url_hd || igData?.profile_pic_url) ? (
                    <img
                      src={igData.profile_pic_url_hd || igData.profile_pic_url}
                      alt=""
                      referrerPolicy="no-referrer"
                      onError={(e) => e.target.style.display = 'none'}
                    />
                  ) : currentUser?.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt=""
                      onError={(e) => e.target.style.display = 'none'}
                    />
                  ) : null}
                  <span className="cp-avatar-initial">
                    {(igData?.full_name || currentUser?.email || 'C').charAt(0).toUpperCase()}
                  </span>
                </div>
                {igData?.is_verified && (
                  <div className="cp-verified-dot" title="Verified">
                    <i className="fas fa-check" />
                  </div>
                )}
              </div>

              {/* Name & handle */}
              <div className="cp-identity-info">
                <h1 className="cp-name">
                  {igData?.full_name || igData?.username || profileData.displayName}
                </h1>
                <p className="cp-handle">
                  <a
                    href={`https://instagram.com/${igData?.username}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <i className="fab fa-instagram" /> @{igData?.username || currentUser?.email?.split('@')[0] || 'creator'}
                  </a>
                </p>
                <div className="cp-badge-row">
                  {igData?.category && (
                    <span className="cp-badge cp-badge-purple">
                      <i className="fas fa-tag" /> {igData.category}
                    </span>
                  )}
                  <span className="cp-badge cp-badge-pink">
                    <i className="fas fa-star" /> {profileData.primaryNiche || 'Niche missing'}
                  </span>
                  <span className="cp-badge cp-badge-slate">
                    <i className="fas fa-map-marker-alt" /> {profileData.location || 'Add location'}
                  </span>
                  {igData?.is_business_account && (
                    <span className="cp-badge cp-badge-blue">
                      <i className="fas fa-briefcase" /> Business
                    </span>
                  )}
                  {igData?.is_private && (
                    <span className="cp-badge cp-badge-slate">
                      <i className="fas fa-lock" /> Private
                    </span>
                  )}
                </div>
              </div>

              <button
                className="cp-btn-refresh"
                onClick={handleRefreshInstagram}
                disabled={refreshLoading}
              >
                <i className={`fas fa-sync-alt ${refreshLoading ? 'fa-spin' : ''}`} />
              </button>
              <button
                className="cp-btn-disconnect"
                onClick={handleDisconnectInstagram}
                title="Disconnect IG"
              >
                <i className="fas fa-unlink" />
              </button>
            </div>
          </div>

          {/* ── STATS STRIP ── */}
          <div className="cp-stats-strip">
            <div className="cp-stat">
              <span className="cp-stat-val">{formatNumber(igData?.followers || 0)}</span>
              <span className="cp-stat-lbl">Followers</span>
            </div>
            <div className="cp-stat-sep" />
            <div className="cp-stat">
              <span className="cp-stat-val">{formatNumber(igData?.following || 0)}</span>
              <span className="cp-stat-lbl">Following</span>
            </div>
            <div className="cp-stat-sep" />
            <div className="cp-stat">
              <span className="cp-stat-val">{formatNumber(igData?.media_count || igData?.posts || 0)}</span>
              <span className="cp-stat-lbl">Posts</span>
            </div>
            <div className="cp-stat-sep" />
            <div className="cp-stat">
              <span className="cp-stat-val">{estimatedEngagement}%</span>
              <span className="cp-stat-lbl">Est. Engagement</span>
            </div>
            <div className="cp-stat-sep" />
            <div className="cp-stat">
              <span className="cp-stat-val">{ffRatio}</span>
              <span className="cp-stat-lbl">F/F Ratio</span>
            </div>
            <div className="cp-stat-sep" />
            <div className="cp-stat">
              <span className="cp-stat-val cp-connected-val">
                <i className="fas fa-check-circle" /> Live
              </span>
              <span className="cp-stat-lbl">Status</span>
            </div>
          </div>
        </div>

        {/* ── TAB BAR ── */}
        <div className="cp-tabs">
          {[
            { id: 'overview', icon: 'fa-id-card', label: 'Overview' },
            { id: 'analytics', icon: 'fa-chart-bar', label: 'Analytics' },
            { id: 'platforms', icon: 'fa-link', label: 'Platforms' },
          ].map(tab => (
            <button
              key={tab.id}
              className={`cp-tab ${activeTab === tab.id ? 'cp-tab-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <i className={`fas ${tab.icon}`} /> {tab.label}
            </button>
          ))}
        </div>

        {/* ── TAB PANELS ── */}

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="cp-grid-layout">
            {/* About */}
            <div className="cp-card cp-card-wide">
              <div className="cp-card-head">
                <div className="cp-icon-wrap cp-icon-purple"><i className="fas fa-user-circle" /></div>
                <h2>About</h2>
              </div>

              <p className="cp-bio-text">{profileData.bioText || igData?.bio || <span style={{ opacity: 0.5 }}><i className="fa-solid fa-pen-to-square"></i> Set up your bio natively...</span>}</p>

              {igData?.external_url && (
                <a
                  href={igData.external_url}
                  target="_blank"
                  rel="noreferrer"
                  className="cp-external-link"
                >
                  <i className="fas fa-external-link-alt" /> {igData.external_url}
                </a>
              )}

              <div className="cp-section-title">Skills & Content Types</div>
              <div className="cp-tags">
                {!profileData.skills || profileData.skills.length === 0 ? (
                  <span style={{ fontSize: '0.9rem', color: '#94a3b8', fontStyle: 'italic' }}>No skills defined yet.</span>
                ) : (
                  profileData.skills.map((s, i) => (
                    <span key={i} className="cp-tag">{s}</span>
                  ))
                )}
              </div>
            </div>

            {/* Account insights */}
            <div className="cp-card">
              <div className="cp-card-head">
                <div className="cp-icon-wrap cp-icon-teal"><i className="fas fa-info-circle" /></div>
                <h2>Account Insights</h2>
              </div>
              <div className="cp-insight-list">
                <div className="cp-insight-row">
                  <span className="cp-insight-label"><i className="fas fa-user-tag" /> Account Type</span>
                  <span className="cp-insight-val">
                    {igData?.is_business_account ? 'Business' : igData?.is_professional_account ? 'Professional' : 'Personal'}
                  </span>
                </div>
                {igData?.category && (
                  <div className="cp-insight-row">
                    <span className="cp-insight-label"><i className="fas fa-tag" /> Category</span>
                    <span className="cp-insight-val">{igData.category}</span>
                  </div>
                )}
                <div className="cp-insight-row">
                  <span className="cp-insight-label"><i className="fas fa-lock-open" /> Visibility</span>
                  <span className="cp-insight-val">{igData?.is_private ? 'Private' : 'Public'}</span>
                </div>
                <div className="cp-insight-row">
                  <span className="cp-insight-label"><i className="fas fa-check-circle" /> Verified</span>
                  <span className={`cp-insight-val ${igData?.is_verified ? 'cp-val-green' : 'cp-val-dim'}`}>
                    {igData?.is_verified ? 'Yes' : 'No'}
                  </span>
                </div>
                {igData?.highlight_reel_count !== undefined && (
                  <div className="cp-insight-row">
                    <span className="cp-insight-label"><i className="fas fa-circle-play" /> Story Highlights</span>
                    <span className="cp-insight-val">{igData.highlight_reel_count}</span>
                  </div>
                )}
                {igData?.pronouns && igData.pronouns.length > 0 && (
                  <div className="cp-insight-row">
                    <span className="cp-insight-label"><i className="fas fa-smile" /> Pronouns</span>
                    <span className="cp-insight-val">{igData.pronouns.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Portfolio Grid */}
            <div className="cp-card cp-card-wide cp-portfolio-section">
              <div className="cp-card-head">
                <div className="cp-icon-wrap cp-icon-blue"><i className="fa-solid fa-camera-retro"></i></div>
                <h2>Recent Work & Portfolio</h2>
              </div>
              <div className="cp-portfolio-grid">
                {profileData.portfolioImages?.some(img => img.trim() !== '') ? (
                  profileData.portfolioImages.map((imgUrl, i) => (
                    imgUrl.trim() !== '' ? (
                      <div key={i} className="cp-portfolio-item">
                        <img src={imgUrl.trim()} alt={`Portfolio slot ${i + 1}`} className="cp-portfolio-img" onError={(e) => { e.target.classList.add('error'); e.target.closest('.cp-portfolio-item').innerHTML = '<div style="padding:40px;text-align:center;color:#64748b;background:rgba(255,255,255,0.03)"><i class="fa-solid fa-link-slash"></i><br/>Broken Link</div>'; }} />
                      </div>
                    ) : (
                      <div key={i} className="cp-portfolio-item empty">
                        <i className="fa-solid fa-plus"></i>
                        <span>Empty Slot</span>
                      </div>
                    )
                  ))
                ) : (
                  <div className="cp-portfolio-empty-state">
                    <i className="fa-solid fa-images fa-3x" style={{ marginBottom: '16px', opacity: 0.3 }}></i>
                    <h3>No master works yet</h3>
                    <p>Use the Edit Details button to paste links to 4 of your best campaign images!</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="cp-grid-layout">
            {/* Audience metrics */}
            <div className="cp-card">
              <div className="cp-card-head">
                <div className="cp-icon-wrap cp-icon-pink"><i className="fas fa-users" /></div>
                <h2>Audience Metrics</h2>
              </div>
              <div className="cp-metric-grid">
                <div className="cp-metric">
                  <span className="cp-metric-val">{formatNumber(igData?.followers || 0)}</span>
                  <span className="cp-metric-lbl">Total Followers</span>
                </div>
                <div className="cp-metric">
                  <span className="cp-metric-val">{formatNumber(igData?.following || 0)}</span>
                  <span className="cp-metric-lbl">Following</span>
                </div>
                <div className="cp-metric">
                  <span className="cp-metric-val">{ffRatio}</span>
                  <span className="cp-metric-lbl">Follow Ratio</span>
                </div>
                <div className="cp-metric">
                  <span className="cp-metric-val cp-val-green">{estimatedEngagement}%</span>
                  <span className="cp-metric-lbl">Est. Engagement</span>
                </div>
              </div>

              {/* Follower tier badge */}
              <div className="cp-tier-wrap">
                {(() => {
                  const f = igData?.followers || 0;
                  if (f >= 1000000) return <span className="cp-tier cp-tier-gold"><i className="fas fa-crown" /> Mega Creator (1M+)</span>;
                  if (f >= 100000) return <span className="cp-tier cp-tier-purple"><i className="fas fa-rocket" /> Macro Creator (100K+)</span>;
                  if (f >= 10000) return <span className="cp-tier cp-tier-blue"><i className="fas fa-bolt" /> Mid-tier Creator (10K+)</span>;
                  if (f >= 1000) return <span className="cp-tier cp-tier-teal"><i className="fas fa-seedling" /> Micro Creator (1K+)</span>;
                  return <span className="cp-tier cp-tier-slate"><i className="fas fa-star" /> Nano Creator</span>;
                })()}
              </div>
            </div>

            {/* Content metrics */}
            <div className="cp-card">
              <div className="cp-card-head">
                <div className="cp-icon-wrap cp-icon-blue"><i className="fas fa-photo-film" /></div>
                <h2>Content Stats</h2>
              </div>
              <div className="cp-metric-grid">
                <div className="cp-metric">
                  <span className="cp-metric-val">{formatNumber(igData?.media_count || igData?.posts || 0)}</span>
                  <span className="cp-metric-lbl">Total Posts</span>
                </div>
                <div className="cp-metric">
                  <span className="cp-metric-val">{igData?.highlight_reel_count ?? '—'}</span>
                  <span className="cp-metric-lbl">Story Highlights</span>
                </div>
                <div className="cp-metric">
                  <span className="cp-metric-val">
                    {igData?.media_count > 0
                      ? Math.round(igData.followers / igData.media_count).toLocaleString()
                      : '—'}
                  </span>
                  <span className="cp-metric-lbl">Followers / Post</span>
                </div>
                <div className="cp-metric">
                  <span className="cp-metric-val cp-val-green">
                    {igData?.is_verified ? <><i className="fas fa-check-circle" /> Yes</> : 'No'}
                  </span>
                  <span className="cp-metric-lbl">Verified</span>
                </div>
              </div>
            </div>

            {/* Brand value card */}
            <div className="cp-card cp-card-wide cp-card-dark">
              <div className="cp-card-head">
                <div className="cp-icon-wrap cp-icon-gold"><i className="fas fa-hand-holding-dollar" /></div>
                <h2>Estimated Brand Value</h2>
              </div>
              <div className="cp-brand-value-row">
                {(() => {
                  const f = igData?.followers || 0;
                  const reel = `₹${formatNumber(Math.round(f * 0.01))} – ₹${formatNumber(Math.round(f * 0.025))}`;
                  const story = `₹${formatNumber(Math.round(f * 0.004))} – ₹${formatNumber(Math.round(f * 0.009))}`;
                  const post = `₹${formatNumber(Math.round(f * 0.006))} – ₹${formatNumber(Math.round(f * 0.018))}`;
                  return (
                    <>
                      <div className="cp-value-item">
                        <i className="fas fa-film" />
                        <div>
                          <strong>{reel}</strong>
                          <span>Per Reel / Video</span>
                        </div>
                      </div>
                      <div className="cp-value-item">
                        <i className="fas fa-image" />
                        <div>
                          <strong>{post}</strong>
                          <span>Per Post / Collab</span>
                        </div>
                      </div>
                      <div className="cp-value-item">
                        <i className="fas fa-circle-play" />
                        <div>
                          <strong>{story}</strong>
                          <span>Per Story Set</span>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
              <p className="cp-value-disclaimer">
                <i className="fas fa-info-circle" /> Estimates are based on industry-standard CPF benchmarks for Indian creators. Actual rates vary by niche and engagement quality.
              </p>
            </div>
          </div>
        )}

        {/* PLATFORMS */}
        {activeTab === 'platforms' && (
          <div className="cp-grid-layout">
            <div className="cp-card cp-card-wide">
              <div className="cp-card-head">
                <div className="cp-icon-wrap cp-icon-teal"><i className="fas fa-link" /></div>
                <h2>Connected Platforms</h2>
              </div>

              <a
                href={`https://instagram.com/${igData?.username}`}
                target="_blank"
                rel="noreferrer"
                className="cp-platform-row"
              >
                <div className="cp-platform-icon cp-ig-icon">
                  <i className="fab fa-instagram" />
                </div>
                <div className="cp-platform-info">
                  <strong>Instagram</strong>
                  <span>@{igData?.username} · {formatNumber(igData?.followers || 0)} followers</span>
                </div>
                <div className="cp-platform-status cp-status-live">
                  <i className="fas fa-circle" /> Live
                </div>
                <i className="fas fa-external-link-alt cp-ext-icon" />
              </a>

              {/* Placeholder "add more" blocks */}
              {['YouTube', 'TikTok', 'Twitter / X'].map(name => (
                <div key={name} className="cp-platform-row cp-platform-disabled">
                  <div className="cp-platform-icon cp-add-icon">
                    <i className="fas fa-plus" />
                  </div>
                  <div className="cp-platform-info">
                    <strong>{name}</strong>
                    <span>Not connected</span>
                  </div>
                  <div className="cp-platform-status cp-status-dim">
                    <i className="fas fa-circle" /> Inactive
                  </div>
                </div>
              ))}
            </div>

            {/* External link card */}
            {igData?.external_url && (
              <div className="cp-card">
                <div className="cp-card-head">
                  <div className="cp-icon-wrap cp-icon-purple"><i className="fas fa-globe" /></div>
                  <h2>Website / Linktree</h2>
                </div>
                <a
                  href={igData.external_url}
                  target="_blank"
                  rel="noreferrer"
                  className="cp-website-link"
                >
                  <i className="fas fa-link" />
                  <span>{igData.external_url}</span>
                  <i className="fas fa-external-link-alt" />
                </a>
              </div>
            )}
          </div>
        )}
      </main>


    </div>
  );
}