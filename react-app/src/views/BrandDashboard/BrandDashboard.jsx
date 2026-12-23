'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/firebase';
import { doc, getDoc, updateDoc, deleteDoc, collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import './BrandDashboard.css';

const acollalogo = '/logo.webp';

export default function BrandDashboard() {
  const { currentUser, userRole, logout } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [applications, setApplications] = useState({}); // mapped by campaignId
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [manageTab, setManageTab] = useState('applicants'); // 'applicants', 'edit'

  const [view, setView] = useState('dashboard'); // 'dashboard', 'profile-setup', 'create-campaign'
  const [showDropdown, setShowDropdown] = useState(false);

  // Profile Form State
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');
  const [logoUrl, setLogoUrl] = useState('');

  // Campaign Form State
  const [campRole, setCampRole] = useState('');
  const [campBudget, setCampBudget] = useState('');
  const [campBadge, setCampBadge] = useState('Open');
  const [campLocation, setCampLocation] = useState('');
  const [campTimeline, setCampTimeline] = useState('');
  const [campNiche, setCampNiche] = useState('');
  const [campDeliverables, setCampDeliverables] = useState('');
  const [campFit, setCampFit] = useState('');
  const [campColor, setCampColor] = useState('#f5a623'); // Default yellow/orange
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
      return;
    }

    if (userRole && userRole !== 'brand') {
      router.push('/creator/marketplace');
      return;
    }

    const fetchBrandData = async () => {
      try {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setProfile(data);

          if (!data.companyName) {
            setView('profile-setup');
          } else {
            // Fetch campaigns
            const q = query(collection(db, 'campaigns'), where('brandUid', '==', currentUser.uid));
            const querySnapshot = await getDocs(q);
            const camps = [];
            querySnapshot.forEach((doc) => {
              camps.push({ id: doc.id, ...doc.data() });
            });
            setCampaigns(camps);

            const appQ = query(collection(db, 'applications'), where('brandName', '==', data.companyName));
            const appSnap = await getDocs(appQ);
            const appsMap = {};
            appSnap.forEach((doc) => {
              const appData = doc.data();
              if (!appsMap[appData.campaignId]) appsMap[appData.campaignId] = [];
              appsMap[appData.campaignId].push({ id: doc.id, ...appData });
            });
            setApplications(appsMap);
          }
        }
      } catch (err) {
        console.error("Error fetching brand profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBrandData();
  }, [currentUser, userRole, router]);

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/');
    } catch (err) {
      console.error("Failed to logout:", err);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        companyName,
        industry,
        logoUrl
      });
      setProfile((prev) => ({ ...prev, companyName, industry, logoUrl }));
      setView('dashboard');
    } catch (err) {
      console.error("Error updating profile:", err);
      alert("Failed to update profile.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCampaignSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Parse deliverables from comma-separated string
    const parsedDeliverables = campDeliverables.split(',').map(item => item.trim()).filter(i => i.length > 0);

    const newCampaign = {
      brandUid: currentUser.uid,
      brand: profile.companyName,
      brandLogo: profile.logoUrl,
      role: campRole,
      budget: campBudget,
      badge: campBadge,
      location: campLocation,
      timeline: campTimeline,
      niche: campNiche,
      fit: campFit,
      deliverables: parsedDeliverables,
      theme: {
        primary: campColor,
        primaryDeep: campColor, // Could darken this, simplified for now
        badgeColor: campColor,
      },
      createdAt: serverTimestamp(),
      status: 'active'
    };

    try {
      const docRef = await addDoc(collection(db, 'campaigns'), newCampaign);
      setCampaigns([{ id: docRef.id, ...newCampaign, createdAt: new Date() }, ...campaigns]);
      alert("Campaign Created Successfully!");
      setView('dashboard');
      // Reset form
      setCampRole(''); setCampBudget(''); setCampLocation(''); setCampTimeline('');
      setCampNiche(''); setCampDeliverables(''); setCampFit('');
    } catch (err) {
      console.error("Error creating campaign:", err);
      alert("Failed to create campaign.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const openManageModal = (camp) => {
    setCampRole(camp.role);
    setCampBudget(camp.budget);
    setCampBadge(camp.badge);
    setCampLocation(camp.location);
    setCampTimeline(camp.timeline);
    setCampNiche(camp.niche);
    setCampDeliverables(camp.deliverables.join(', '));
    setCampFit(camp.fit);
    setCampColor(camp.theme?.primary || '#f5a623');
    setEditingCampaign(camp);
    setManageTab('applicants');
  };

  const handleUpdateCampaign = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const parsedDeliverables = campDeliverables.split(',').map(item => item.trim()).filter(i => i.length > 0);
    
    try {
      const campRef = doc(db, 'campaigns', editingCampaign.id);
      await updateDoc(campRef, {
        role: campRole, budget: campBudget, badge: campBadge, location: campLocation,
        timeline: campTimeline, niche: campNiche, fit: campFit, deliverables: parsedDeliverables,
        theme: { primary: campColor, primaryDeep: campColor, badgeColor: campColor }
      });
      
      const updatedCampaigns = campaigns.map(c => 
        c.id === editingCampaign.id ? { ...c, role: campRole, budget: campBudget, badge: campBadge, location: campLocation, timeline: campTimeline, niche: campNiche, fit: campFit, deliverables: parsedDeliverables, theme: { primary: campColor, primaryDeep: campColor, badgeColor: campColor } } : c
      );
      setCampaigns(updatedCampaigns);
      alert("Campaign updated!");
      setEditingCampaign(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update campaign.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCampaign = async () => {
    if (!window.confirm("Are you sure you want to completely delete this campaign?")) return;
    setIsSubmitting(true);
    try {
      await deleteDoc(doc(db, 'campaigns', editingCampaign.id));
      setCampaigns(campaigns.filter(c => c.id !== editingCampaign.id));
      setEditingCampaign(null);
    } catch(err) {
      console.error(err);
      alert("Failed to delete.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="brand-dash-loading">Loading Dashboard...</div>;
  }

  return (
    <div className="brand-dashboard">
      <header className="brand-header">
        <div className="brand-header-inner">
          <Link href="/" className="brand-logo" style={{ textDecoration: 'none', color: '#fff', fontSize: '1.2rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src={acollalogo} alt="A Collab Media logo" style={{ height: 32, width: 'auto' }} />
            ACollab Media
          </Link>
          <div className="header-actions">
            {profile?.companyName && (
              <div className="brand-user-dropdown-container">
                <div
                  className="brand-user-info"
                  onClick={() => setShowDropdown(!showDropdown)}
                  style={{ cursor: 'pointer' }}
                >
                  <img src={profile.logoUrl || '/images/default-brand.png'} alt="Brand Logo" className="brand-mini-logo" />
                  <span>{profile.companyName}</span>
                  <i className="fa-solid fa-chevron-down" style={{ fontSize: '0.8rem', marginLeft: '4px', color: '#a3a093', transition: 'transform 0.2s', transform: showDropdown ? 'rotate(180deg)' : 'none' }}></i>
                </div>

                {showDropdown && (
                  <div className="brand-dropdown-menu">
                    <button className="brand-logout-btn" onClick={handleLogout}>
                      <i className="fa-solid fa-arrow-right-from-bracket"></i>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="brand-main">
        {view === 'profile-setup' && (
          <div className="brand-form-card">
            <h2>Complete Your Brand Profile</h2>
            <p>We need a few details before you can start hiring creators.</p>
            <form onSubmit={handleProfileSubmit}>
              <div className="form-group">
                <label>Company/Brand Name</label>
                <input type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} required placeholder="e.g. Adventure Hive" />
              </div>
              <div className="form-group">
                <label>Industry / Niche</label>
                <input type="text" value={industry} onChange={e => setIndustry(e.target.value)} required placeholder="e.g. Travel, Skincare, Tech" />
              </div>
              <div className="form-group">
                <label>Logo Image URL</label>
                <input type="url" value={logoUrl} onChange={e => setLogoUrl(e.target.value)} required placeholder="https://example.com/logo.png" />
              </div>
              <button type="submit" className="brand-btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Profile & Continue'}
              </button>
            </form>
          </div>
        )}

        {view === 'dashboard' && profile?.companyName && (
          <div className="brand-dashboard-body">
            <div className="dashboard-header-row">
              <div>
                <h2>Welcome, {profile.companyName}</h2>
                <p>Manage your influencer campaigns and hiring pipelines.</p>
              </div>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <Link href="/brand/creators" className="btn-manage" style={{ textDecoration: 'none', padding: '12px 24px', fontSize: '1rem', background: 'rgba(255,255,255,0.1)' }}>
                  <i className="fa-solid fa-users" style={{ marginRight: '8px' }}></i> Browse Creators
                </Link>
                <button className="brand-btn-primary" onClick={() => setView('create-campaign')}>
                  <i className="fa-solid fa-plus"></i> Create New Campaign
                </button>
              </div>
            </div>

            <div className="campaigns-list">
              <h3>Your Active Campaigns</h3>
              {campaigns.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon"><i className="fa-solid fa-bullhorn"></i></div>
                  <h4>No campaigns yet</h4>
                  <p>Create your first campaign to start attracting top creators.</p>
                </div>
              ) : (
                <div className="brand-camp-grid">
                  {campaigns.map(camp => (
                    <div className="brand-camp-card" key={camp.id} style={{ '--camp-color': camp.theme?.primary || '#f5a623' }}>
                      <div className="camp-card-header">
                        <span className="camp-badge" style={{ color: camp.theme?.primary, borderColor: camp.theme?.primary }}>{camp.badge}</span>
                        <span className="camp-budget">{camp.budget}</span>
                      </div>
                      <h4>{camp.role}</h4>
                      <p className="camp-deliverables-text">{camp.deliverables?.join(' • ')}</p>
                      <div className="camp-card-footer">
                        <span><i className="fa-solid fa-users"></i> {applications[camp.id]?.length || 0} Applicants</span>
                        <button className="btn-manage" onClick={() => openManageModal(camp)}>View Details</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'create-campaign' && (
          <div className="brand-form-card large-form">
            <div className="form-header-row">
              <h2>Launch a New Campaign</h2>
              <button className="btn-back-text" onClick={() => setView('dashboard')}>Cancel</button>
            </div>

            <form onSubmit={handleCampaignSubmit} className="campaign-form-grid">
              <div className="form-group full-width">
                <label>Campaign / Role Title</label>
                <input type="text" value={campRole} onChange={e => setCampRole(e.target.value)} required placeholder="e.g. Travel & Outdoor Adventure Creators" />
              </div>

              <div className="form-group">
                <label>Budget Range</label>
                <input type="text" value={campBudget} onChange={e => setCampBudget(e.target.value)} required placeholder="e.g. ₹8K–18K" />
              </div>

              <div className="form-group">
                <label>Status Badge</label>
                <select value={campBadge} onChange={e => setCampBadge(e.target.value)}>
                  <option value="Open">Open</option>
                  <option value="Hiring Now">Hiring Now</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>

              <div className="form-group">
                <label>Location Targeting</label>
                <input type="text" value={campLocation} onChange={e => setCampLocation(e.target.value)} required placeholder="e.g. All India, Metro Cities" />
              </div>

              <div className="form-group">
                <label>Timeline</label>
                <input type="text" value={campTimeline} onChange={e => setCampTimeline(e.target.value)} required placeholder="e.g. 4 weeks, 10 days" />
              </div>

              <div className="form-group">
                <label>Niche / Category</label>
                <input type="text" value={campNiche} onChange={e => setCampNiche(e.target.value)} required placeholder="e.g. Travel / Adventure" />
              </div>

              <div className="form-group">
                <label>Brand Theme Color</label>
                <input type="color" value={campColor} onChange={e => setCampColor(e.target.value)} className="color-picker" />
              </div>

              <div className="form-group full-width">
                <label>Deliverables (Comma separated)</label>
                <input type="text" value={campDeliverables} onChange={e => setCampDeliverables(e.target.value)} required placeholder="e.g. 1 Reel, 2 Stories, 1 Post" />
              </div>

              <div className="form-group full-width">
                <label>Who is the best fit? (Requirements)</label>
                <textarea value={campFit} onChange={e => setCampFit(e.target.value)} required rows={4} placeholder="e.g. Travel, trekking, or outdoor adventure creators. Authentic storytelling..." />
              </div>

              <div className="form-actions full-width">
                <button type="submit" className="brand-btn-primary massive" disabled={isSubmitting}>
                  {isSubmitting ? 'Publishing...' : 'Publish Campaign to Creator Marketplace'}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* --- Manage Campaign Modal --- */}
      {editingCampaign && (
        <div className="auth-modal-overlay" onClick={() => !isSubmitting && setEditingCampaign(null)} style={{zIndex: 1000}}>
          <div className="auth-modal" onClick={e => e.stopPropagation()} style={{maxWidth: '600px', width: '90%', maxHeight: '90vh', overflowY: 'auto'}}>
            <button className="auth-modal-close" onClick={() => setEditingCampaign(null)} disabled={isSubmitting}>
              <i className="fas fa-times"></i>
            </button>

            <div className="auth-modal-header" style={{ marginBottom: '20px' }}>
              <h2>Manage: {editingCampaign.role}</h2>
            </div>

            <div className="auth-role-tabs" style={{ marginBottom: '24px' }}>
              <button 
                className={`auth-tab ${manageTab === 'applicants' ? 'active' : ''}`}
                onClick={() => setManageTab('applicants')}
              >
                <i className="fa-solid fa-users"></i> Applicants ({applications[editingCampaign.id]?.length || 0})
              </button>
              <button 
                className={`auth-tab ${manageTab === 'edit' ? 'active' : ''}`}
                onClick={() => setManageTab('edit')}
              >
                <i className="fa-solid fa-pen"></i> Edit Details
              </button>
            </div>

            {manageTab === 'applicants' && (
              <div className="applicants-list-container">
                {(!applications[editingCampaign.id] || applications[editingCampaign.id].length === 0) ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                    <i className="fa-solid fa-inbox fa-3x" style={{ opacity: 0.2, marginBottom: '16px' }}></i>
                    <h3>No applicants yet</h3>
                    <p>When creators pitch your campaign, they will appear here.</p>
                  </div>
                ) : (
                  <div className="applications-grid" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {applications[editingCampaign.id].map(app => (
                      <div key={app.id} style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                          <h4 style={{ margin: 0, color: '#fff' }}>Creator Application</h4>
                          <span style={{ fontSize: '0.8rem', color: '#f5a623', background: 'rgba(245,166,35,0.1)', padding: '4px 8px', borderRadius: '4px' }}>NEW</span>
                        </div>
                        {app.pitchMessage && (
                          <div style={{ padding: '12px', background: 'rgba(0,0,0,0.3)', borderRadius: '8px', color: '#a3a093', fontSize: '0.9rem', fontStyle: 'italic', marginBottom: '16px' }}>
                            "{app.pitchMessage}"
                          </div>
                        )}
                        <button className="btn-manage" style={{ width: '100%' }}>Review Profile (Coming Soon)</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {manageTab === 'edit' && (
              <form onSubmit={handleUpdateCampaign} className="brand-form-card" style={{ padding: 0, background: 'transparent' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label style={{ color: '#64748b' }}>Campaign Title/Role</label>
                    <input type="text" value={campRole} onChange={e => setCampRole(e.target.value)} required style={{ color: '#0f172a', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1' }} />
                  </div>
                  <div className="form-group">
                    <label style={{ color: '#64748b' }}>Budget</label>
                    <input type="text" value={campBudget} onChange={e => setCampBudget(e.target.value)} required style={{ color: '#0f172a', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1' }} />
                  </div>
                  <div className="form-group">
                    <label style={{ color: '#64748b' }}>Status Badge</label>
                    <select value={campBadge} onChange={e => setCampBadge(e.target.value)} style={{ color: '#0f172a', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', width: '100%', padding: '12px', borderRadius: '8px' }}>
                      <option value="Open">Open</option>
                      <option value="Hiring Now">Hiring Now</option>
                      <option value="Urgent">Urgent</option>
                      <option value="Performance">Performance</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label style={{ color: '#64748b' }}>Timeline</label>
                    <input type="text" value={campTimeline} onChange={e => setCampTimeline(e.target.value)} required style={{ color: '#0f172a', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1' }} />
                  </div>
                </div>
                
                <div className="form-group" style={{ marginTop: '16px' }}>
                  <label style={{ color: '#64748b' }}>Deliverables (comma separated)</label>
                  <input type="text" value={campDeliverables} onChange={e => setCampDeliverables(e.target.value)} required style={{ color: '#0f172a', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1' }} />
                </div>

                <div style={{ display: 'flex', gap: '16px', marginTop: '24px' }}>
                  <button type="submit" className="brand-btn-primary" style={{ flex: 1 }} disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button type="button" onClick={handleDeleteCampaign} className="brand-btn-primary" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid #ef4444' }} disabled={isSubmitting}>
                    Delete Campaign
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}