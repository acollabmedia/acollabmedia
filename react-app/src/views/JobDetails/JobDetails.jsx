'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { liveCampaigns as premiumCampaigns } from '../../liveCampaignsData';
import { liveCampaigns as regularCampaigns } from '../../data';
import './JobDetails.css';

// Using PremiumCards logic
function parseDel(str) {
  const m = str.match(/^(\d+)\s+(.+)$/);
  return m ? { count: m[1], type: m[2] } : { count: '', type: str };
}

function DelIcon({ type, color }) {
  const t = type.toLowerCase();
  if (t.includes('reel'))
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <rect x="2" y="5" width="14" height="14" rx="2.5" stroke={color} strokeWidth="1.3" />
        <path d="M16 8.5 L21 6.5 C21.5 6.3 22 6.6 22 7.2 L22 16.8 C22 17.4 21.5 17.7 21 17.5 L16 15.5" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9" cy="12" r="2.5" stroke={color} strokeWidth="1.2" />
      </svg>
    );
  if (t.includes('stor'))
    return (
      <svg width="20" height="24" viewBox="0 0 16 20" fill="none">
        <rect x="1" y="1" width="14" height="18" rx="2.5" stroke={color} strokeWidth="1.3" />
        <path d="M5 3 L11 3" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
        <path d="M5 17 L11 17" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  if (t.includes('post') || t.includes('carousel'))
    return (
      <svg width="24" height="20" viewBox="0 0 20 16" fill="none">
        <rect x="1" y="1" width="12" height="14" rx="2" stroke={color} strokeWidth="1.3" />
        <rect x="5" y="1" width="14" height="14" rx="2" stroke={color} strokeWidth="1.3" />
        <circle cx="12" cy="6" r="1.5" stroke={color} strokeWidth="1.2" />
        <path d="M5 15 L9 11 L13 15 L19 9 L19 15" stroke={color} strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    );
  return <circle cx="12" cy="12" r="8" stroke={color} strokeWidth="1.3" fill="none" />;
}

// Combine campaigns to mock complete DB table
const allCampaigns = [...premiumCampaigns, ...regularCampaigns];

export default function JobDetails() {
  const { id } = useParams();
  const router = useRouter();
  const { currentUser, openAuthModal } = useAuth();
  
  const [campaign, setCampaign] = useState(null);
  const [isApplying, setIsApplying] = useState(false);
  const [pitchMessage, setPitchMessage] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const found = allCampaigns.find(c => 
      c.brand.toLowerCase().replace(/[^a-z0-9]+/g, '-') === id
    );
    if (found) {
      setCampaign(found);
    } else {
      setCampaign(allCampaigns[0]);
    }
  }, [id]);

  if (!campaign) {
    return <div className="job-details-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Details...</div>;
  }

  const theme = campaign.theme || {};
  const accent = theme.accentText || theme.primary || "#f5a623";
  const accentDeep = theme.primaryDeep || "#e64a19";

  const handleApplyClick = () => {
    if (!currentUser) openAuthModal('creator');
    else setShowApplyModal(true);
  };

  const submitApplication = async (e) => {
    e.preventDefault();
    setIsApplying(true);
    try {
      await addDoc(collection(db, 'applications'), {
        campaignId: campaign.brand,
        brandName: campaign.brand,
        creatorUid: currentUser.uid,
        pitchMessage: pitchMessage.trim() || null,
        status: 'pending',
        appliedAt: serverTimestamp()
      });
      alert('Application Submitted Successfully!');
      setShowApplyModal(false);
      setPitchMessage('');
    } catch (err) {
      console.error("Failed to submit pitch", err);
      alert("Failed to submit application. Please try again.");
    } finally {
      setIsApplying(false);
    }
  };

  const dels = (campaign.deliverables || []).map(parseDel);

  const keyRequirements = [
    "Over 10,000 highly engaged followers.",
    "Consistent posting schedule.",
    "Uncompressed video assets.",
    "Previous niche experience is a plus.",
    "Understanding of CTA-driven scripting."
  ];

  return (
    <div className="job-details-page" style={{ '--pc-accent': accent }}>
      <div className="jd-grid-bg"></div>

      {/* Header Reusable */}
      <header className="marketplace-header" style={{background: 'rgba(5, 5, 5, 0.85)'}}>
        <div className="job-root" style={{ padding: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', maxWidth: '1100px' }}>
          <Link href="/creator/marketplace" className="brand-logo" style={{textDecoration: 'none', color: '#fff', fontSize: '1.2rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px'}}>
            <img src="/images/logo-light.svg" alt="A Collab Media logo" style={{height: 32, width: 32}} />
            ACollab Media
          </Link>
          <div className="header-actions">
            <button onClick={() => router.back()} className="back-btn">
              <i className="fa-solid fa-arrow-left"></i> Back
            </button>
          </div>
        </div>
      </header>

      <main className="job-root">
        {/* â”€â”€ Hero Banner â”€â”€ */}
        <section className="jd-hero">
          <div className="jd-hero-top">
            <div className="jd-badge-budget" style={{ background: accent }}>
              {campaign.budget || "₹15K-30K"}
            </div>
            <div className="jd-badge-hiring" style={{ borderColor: `${accent}60`, color: accent }}>
              <span className="jd-hiring-dot" style={{ background: accent }}></span>
              {campaign.badge || "Hiring Now"}
            </div>
          </div>

          <div className="jd-hero-ghost">
            {campaign.brand.toUpperCase()}
          </div>

          <div className="jd-hero-content">
            <div className="jd-hero-logo" style={{ borderColor: `${accent}40` }}>
              <img src={campaign.brandLogo || '/images/default-brand.png'} alt={campaign.brand} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '14px' }} />
            </div>
            <div className="jd-hero-titles">
              <h1>
                {campaign.role.split(' ').map((word, i) => {
                  const highlights = ['content', 'creators', 'ambassadors', 'reviewers', 'hunters', 'campaign'];
                  return highlights.some(h => word.toLowerCase().includes(h))
                    ? <span key={i} style={{ color: accent }}>{word} </span>
                    : <span key={i}>{word} </span>;
                })}
              </h1>
              <div className="jd-hero-brand" style={{ color: `${accent}cc` }}>
                {campaign.brand} &bull; {campaign.niche}
              </div>
            </div>
          </div>
        </section>

        {/* â”€â”€ Body â”€â”€ */}
        <section className="job-body">
          {/* Main Column */}
          <div className="job-main-col">
            
            {/* Best Fit Box */}
            <div className="jd-fit-row">
              <div className="jd-fit-icon" style={{ borderColor: `${accent}40` }}>
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M4 8 L7 11 L13 4" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p className="jd-fit-text">
                <b style={{ color: `${accent}cc`, marginRight: '6px' }}>Best fit:</b> 
                {campaign.fit || "Creators matching this criteria."}
              </p>
            </div>

            <div className="jd-card">
              <h2>What You'll Deliver</h2>
              <div className="jd-deliverables">
                {dels.map((d, i) => (
                  <div className="jd-del" key={i} style={{ borderColor: `${accent}20` }}>
                    <DelIcon type={d.type} color={accent} />
                    <div className="jd-del-count" style={{ color: accent }}>{d.count}</div>
                    <div className="jd-del-type">{d.type}</div>
                  </div>
                ))}
              </div>

              {/* Tags/Pills under deliverables */}
              <div className="jd-tags" style={{ marginTop: '24px' }}>
                <div className="jd-tag" style={{ borderColor: `${accent}40`, color: `${accent}ff` }}>
                  <i className="fa-solid fa-location-dot"></i> {campaign.location}
                </div>
                <div className="jd-tag" style={{ borderColor: `${accent}40`, color: `${accent}ff` }}>
                  <i className="fa-regular fa-clock"></i> {campaign.timeline}
                </div>
                <div className="jd-tag" style={{ borderColor: `${accent}40`, color: `${accent}ff` }}>
                  <i className="fa-solid fa-layer-group"></i> {campaign.niche}
                </div>
              </div>
            </div>

            <div className="jd-card">
              <h2>Key Requirements</h2>
              <ul className="req-list">
                {keyRequirements.map((req, i) => (
                  <li key={i}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginTop: '4px' }}>
                      <circle cx="8" cy="8" r="6" stroke={`${accent}60`} strokeWidth="1.5" />
                      <path d="M5 8 L7 10 L11 5" stroke={`${accent}`} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {req}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sidebar Column */}
          <aside className="jd-sidebar">
            <button 
              className="btn-pitch-massive" 
              onClick={handleApplyClick}
              style={{ background: `linear-gradient(135deg, ${accent}, ${accentDeep})` }}
            >
              Take this brief
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginLeft: '4px' }}>
                <path d="M3 8 L13 8 M9 4 L13 8 L9 12" stroke="#0f0900" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <div className="jd-safety">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke={`${accent}80`} strokeWidth="1.5" fill="rgba(255,255,255,0.02)"/>
                <path d="M9 12l2 2 4-4" stroke={`${accent}`} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <div className="jd-safety-text">
                <h4>Verified Escrow Partner</h4>
                <p>Payments secured by A Collab Media before content creation begins.</p>
              </div>
            </div>
          </aside>
        </section>
      </main>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="detail-modal-overlay">
          <div className="detail-modal">
            <button className="close-modal" onClick={() => setShowApplyModal(false)}>
              &times;
            </button>
            <h2 style={{ fontFamily: 'Bebas Neue', fontSize: '2.4rem', letterSpacing: '0.05em' }}>
              Pitch to <span style={{ color: accent }}>{campaign.brand}</span>
            </h2>
            <p>Tell the brand why you are a perfect fit for this specific role. Keep it brief and highlight past success.</p>
            <form onSubmit={submitApplication}>
              <textarea
                placeholder="Hi! I've recently worked on similar campaigns..."
                value={pitchMessage}
                onChange={(e) => setPitchMessage(e.target.value)}
                required
                rows={5}
                className="pitch-input"
                style={{ '--pc-accent': accent }}
              />
              <button 
                type="submit" 
                className="btn-pitch-massive" 
                disabled={isApplying} 
                style={{ background: `linear-gradient(135deg, ${accent}, ${accentDeep})`, opacity: isApplying ? 0.6 : 1 }}
              >
                {isApplying ? 'Submitting...' : 'Send Pitch'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}