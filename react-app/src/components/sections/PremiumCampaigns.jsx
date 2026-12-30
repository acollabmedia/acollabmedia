'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { db } from '../../lib/firebase.js';
import { collection, addDoc, serverTimestamp, doc, updateDoc, getDocs } from 'firebase/firestore';
import './PremiumCampaigns.css';

/* ── helper: parse "2 Reels" → { count: "2", type: "Reels" } ── */
function parseDel(str) {
  const m = str.match(/^(\d+)\s+(.+)$/);
  return m ? { count: m[1], type: m[2] } : { count: '', type: str };
}

/* ── deliverable icon by keyword ── */
function DelIcon({ type, color }) {
  const t = type.toLowerCase();
  if (t.includes('reel'))
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="2" y="5" width="14" height="14" rx="2.5" stroke={color} strokeWidth="1.3" />
        <path d="M16 10 L22 7.5 L22 16.5 L16 14" stroke={color} strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="9" cy="12" r="2" fill={color} opacity="0.35" />
      </svg>
    );
  if (t.includes('stor'))
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="5" y="2" width="14" height="20" rx="3" stroke={color} strokeWidth="1.3" />
        <circle cx="12" cy="19.5" r="1" fill={color} opacity="0.4" />
        <rect x="8" y="6" width="8" height="1.5" rx="0.75" fill={color} opacity="0.5" />
        <rect x="8" y="9" width="5" height="1.5" rx="0.75" fill={color} opacity="0.3" />
        <rect x="8" y="12" width="8" height="4" rx="1" stroke={color} strokeWidth="0.9" opacity="0.4" />
      </svg>
    );
  if (t.includes('carousel'))
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="2" y="5" width="7" height="14" rx="2" stroke={color} strokeWidth="1.3" />
        <rect x="11" y="5" width="11" height="6" rx="2" stroke={color} strokeWidth="1.3" />
        <rect x="11" y="13" width="11" height="6" rx="2" stroke={color} strokeWidth="1.3" opacity="0.45" />
      </svg>
    );
  if (t.includes('post'))
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="3" stroke={color} strokeWidth="1.3" />
        <path d="M3 15 L8 11 L12 14 L17 9 L21 13" stroke={color} strokeWidth="1.2" strokeLinejoin="round" fill="none" />
        <circle cx="8.5" cy="8.5" r="2" fill={color} opacity="0.35" />
      </svg>
    );
  if (t.includes('blog'))
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="2" width="18" height="20" rx="3" stroke={color} strokeWidth="1.3" />
        <line x1="7" y1="7" x2="17" y2="7" stroke={color} strokeWidth="1.2" opacity="0.5" />
        <line x1="7" y1="10.5" x2="14" y2="10.5" stroke={color} strokeWidth="1.2" opacity="0.35" />
        <line x1="7" y1="14" x2="17" y2="14" stroke={color} strokeWidth="1.2" opacity="0.25" />
        <line x1="7" y1="17.5" x2="12" y2="17.5" stroke={color} strokeWidth="1.2" opacity="0.2" />
      </svg>
    );
  // fallback
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke={color} strokeWidth="1.3" />
      <circle cx="12" cy="12" r="4" stroke={color} strokeWidth="1.2" opacity="0.4" />
    </svg>
  );
}

/* ── helper: lighten a hex color for dark-bg vibrancy ── */
function adjustColor(hex) {
  // If the color is very dark (like #1a1a1a), return a gold accent instead
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  if (brightness < 60) return '#F5A623'; // gold for very dark brands
  return hex;
}

const CARDS_VISIBLE = 3;

/* ── Single premium card ───────────────────────── */
function PremiumCard({ campaign, onApply }) {
  const router = useRouter();
  const accent = adjustColor(campaign.theme.primary);
  const accentDeep = adjustColor(campaign.theme.primaryDeep);
  const dels = campaign.deliverables.map(parseDel);

  return (
    <div className="pc-slide">
      <div className="pc-card" style={{ '--pc-accent': accent, '--pc-accent-deep': accentDeep }}>

        {/* ── Banner ── */}
        <div className="pc-banner">
          <div className="pc-banner-grid" style={{
            backgroundImage: `linear-gradient(${accent}0A 1px, transparent 1px), linear-gradient(90deg, ${accent}0A 1px, transparent 1px)`
          }} />
          <div className="pc-ghost">{campaign.brand.toUpperCase()}</div>

          <div className="pc-banner-top">
            <div className="pc-pay">{campaign.budget}</div>
            <div className="pc-hire-badge" style={{
              borderColor: campaign.badge === 'Hiring Now' || campaign.badge === 'Urgent'
                ? `${accent}50` : `${accent}30`
            }}>
              <span className="pc-hire-dot" style={{ background: accent }} />
              {campaign.badge === 'Hiring Now' ? 'Hiring' : campaign.badge}
            </div>
          </div>

          <div className="pc-brand-row">
            <div className="pc-brand-logo" style={{ borderColor: `${accent}25` }}>
              <img src={campaign.brandLogo} alt={campaign.brand} />
            </div>
            <div>
              <div className="pc-brand-name" style={{ color: `${accent}ee` }}>{campaign.brand.toUpperCase()}</div>
              <div className="pc-brand-sub">{campaign.niche}</div>
            </div>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="pc-body">
          <h3 className="pc-title">
            {campaign.role.split(' ').map((word, i) => {
              // Highlight key words with accent
              const highlights = ['content', 'creators', 'ambassadors', 'reviewers', 'hunters', 'campaign'];
              return highlights.some(h => word.toLowerCase().includes(h))
                ? <span key={i} style={{ color: accent }}>{word} </span>
                : <span key={i}>{word} </span>;
            })}
          </h3>

          <div className="pc-fit-row">
            <div className="pc-fit-icon" style={{ background: `${accent}12`, borderColor: `${accent}28` }}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6.5" stroke={accent} strokeWidth="1.2" />
                <path d="M5 8.5 L7 10.5 L11 5.5" stroke={accent} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="pc-fit-text">
              <b style={{ color: `${accent}cc` }}>Best fit:</b> {campaign.fit}
            </p>
          </div>

          <div className="pc-section-label">What you'll deliver</div>
          <div className="pc-deliverables">
            {dels.map((d, i) => (
              <div className="pc-del" key={i} style={{ borderColor: `${accent}18` }}>
                <div className="pc-del-icon">
                  <DelIcon type={d.type} color={accent} />
                </div>
                <div className="pc-del-count" style={{ color: accent }}>{d.count}</div>
                <div className="pc-del-type">{d.type}</div>
              </div>
            ))}
          </div>

          <div className="pc-tags">
            <div className="pc-tag">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path d="M8 2 C5.2 2 3 4.4 3 7.2 C3 10.8 8 14 8 14 C8 14 13 10.8 13 7.2 C13 4.4 10.8 2 8 2Z" stroke="#5a5040" strokeWidth="1.2" fill="none" />
                <circle cx="8" cy="7" r="1.8" fill="#5a5040" opacity="0.7" />
              </svg>
              {campaign.location}
            </div>
            <div className="pc-tag">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="5.5" stroke="#5a5040" strokeWidth="1.2" />
                <path d="M8 5 L8 8.5 L10.5 10" stroke="#5a5040" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {campaign.timeline}
            </div>
            <div className="pc-tag">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path d="M3 5 C3 3.9 3.9 3 5 3 L11 3 C12.1 3 13 3.9 13 5 L13 11 C13 12.1 12.1 13 11 13 L5 13 C3.9 13 3 12.1 3 11 Z" stroke="#5a5040" strokeWidth="1.1" fill="none" />
                <path d="M6 7 C6 5.9 6.9 5 8 5 C9.1 5 10 5.9 10 7 C10 8.6 8 10 8 10 C8 10 6 8.6 6 7Z" fill="#5a5040" opacity="0.6" />
              </svg>
              {campaign.niche}
            </div>
          </div>

          <div className="pc-divider" />

          <div className="pc-cta">
            <button
              className="pc-btn-primary"
              onClick={(e) => { e.preventDefault(); onApply(campaign); }}
              style={{ background: `linear-gradient(135deg, ${accent}, ${accentDeep})`, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M3 8 L13 8 M9 4 L13 8 L9 12" stroke="#0f0900" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Pitch Profile
            </button>
            <button
              className="pc-btn-secondary"
              style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', fontFamily: 'inherit' }}
              onClick={(e) => { e.preventDefault(); router.push('/campaign/' + campaign.brand.toLowerCase().replace(/[^a-z0-9]+/g, '-')); }}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.3" />
                <path d="M10.5 10.5 L13.5 13.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              View Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Main component ────────────────────────────── */
export default function PremiumCampaigns() {
  const { currentUser, isPremium, openAuthModal } = useAuth();

  // Dynamic Campaigns State
  const [campaigns, setCampaigns] = useState([]);
  const [isLoadingCamps, setIsLoadingCamps] = useState(true);

  const [currentIndex, setCurrentIndex] = useState(CARDS_VISIBLE);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isProcessingPay, setIsProcessingPay] = useState(false);

  // Application Modal State
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pitchMessage, setPitchMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const autoPlayRef = useRef(null);

  // Fetch campaigns from Firestore
  useEffect(() => {
    const fetchCamps = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'campaigns'));
        const loaded = [];
        querySnapshot.forEach(d => {
          if (d.data().status === 'active') loaded.push({ id: d.id, ...d.data() });
        });
        setCampaigns(loaded);
      } catch (err) {
        console.error('Failed to fetch campaigns', err);
      } finally {
        setIsLoadingCamps(false);
      }
    };
    fetchCamps();
  }, []);

  const totalReal = campaigns.length;
  const isInfiniteScroll = totalReal >= CARDS_VISIBLE;

  // Clone for infinite scroll (only if we have enough items)
  const cloned = isInfiniteScroll ? [
    ...campaigns.slice(-CARDS_VISIBLE),
    ...campaigns,
    ...campaigns.slice(0, CARDS_VISIBLE),
  ] : [...campaigns];

  // Force starting index to 0 if not doing infinite scroll tricks
  useEffect(() => {
    if (!isLoadingCamps) {
      setCurrentIndex(isInfiniteScroll ? CARDS_VISIBLE : 0);
    }
  }, [isLoadingCamps, isInfiniteScroll]);

  const handleTransitionEnd = useCallback(() => {
    setIsTransitioning(false);
    if (!isInfiniteScroll) return;

    if (currentIndex >= totalReal + CARDS_VISIBLE) {
      setCurrentIndex(CARDS_VISIBLE);
    }
    if (currentIndex <= CARDS_VISIBLE - 1) {
      setCurrentIndex(totalReal);
    }
  }, [currentIndex, totalReal, isInfiniteScroll]);

  const goNext = useCallback(() => {
    if (isTransitioning || totalReal === 0) return;
    if (!isInfiniteScroll && currentIndex >= totalReal - 1) return; // Prevent going out of bounds naturally
    setIsTransitioning(true);
    setCurrentIndex(prev => prev + 1);
  }, [isTransitioning, totalReal, isInfiniteScroll, currentIndex]);

  const goPrev = useCallback(() => {
    if (isTransitioning || totalReal === 0) return;
    if (!isInfiniteScroll && currentIndex <= 0) return; // Prevent going out of bounds naturally
    setIsTransitioning(true);
    setCurrentIndex(prev => prev - 1);
  }, [isTransitioning, totalReal, isInfiniteScroll, currentIndex]);

  const pauseAuto = useCallback(() => clearInterval(autoPlayRef.current), []);
  const resumeAuto = useCallback(() => {
    clearInterval(autoPlayRef.current);
    if (!isModalOpen) {
      autoPlayRef.current = setInterval(goNext, 4000);
    }
  }, [goNext, isModalOpen]);

  useEffect(() => {
    if (isModalOpen) pauseAuto();
    else resumeAuto();
    return () => clearInterval(autoPlayRef.current);
  }, [isModalOpen, pauseAuto, resumeAuto]);

  // Handlers for Application
  const handleApplyClick = (campaign) => {
    if (!currentUser) {
      openAuthModal('creator');
      return;
    }
    setSelectedCampaign(campaign);
    setIsModalOpen(true);
    setPitchMessage('');
    setSubmitSuccess(false);
  };

  const submitApplication = async () => {
    if (!currentUser || !selectedCampaign) return;
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'applications'), {
        campaignId: selectedCampaign.id || selectedCampaign.brand,
        brandName: selectedCampaign.brand,
        creatorUid: currentUser.uid,
        pitchMessage: pitchMessage.trim() || null,
        status: 'pending',
        appliedAt: serverTimestamp()
      });
      setSubmitSuccess(true);
      setTimeout(() => {
        setIsModalOpen(false);
        setSelectedCampaign(null);
        setSubmitSuccess(false);
      }, 2000);
    } catch (err) {
      console.error("Failed to submit pitch", err);
      alert("Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Razorpay Payment Logic ---
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    if (!currentUser) {
      openAuthModal('creator');
      return;
    }

    setIsProcessingPay(true);
    const res = await loadRazorpayScript();

    if (!res) {
      alert("Failed to load Razorpay SDK. Are you online?");
      setIsProcessingPay(false);
      return;
    }

    const options = {
      key: 'rzp_test_aE1ssMlQXiF6eD', // Test Key ID provided
      amount: 9900, // ₹999.00
      currency: "INR",
      name: "A|Collab Media",
      description: "Premium Campaign Access",
      image: "/images/logo-dark.svg", // Using your logo
      handler: async function (response) {
        // Success callback
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          await updateDoc(userRef, {
            isPremium: true,
            premiumSince: serverTimestamp(),
            razorpayPaymentId: response.razorpay_payment_id
          });
          // Note: AuthContext listener will automatically pick up this change and update isPremium
          alert("Success! Premium campaigns unlocked.");
        } catch (error) {
          console.error("Error upgrading user:", error);
          alert("Payment verified, but failed to update status. Please contact support.");
        } finally {
          setIsProcessingPay(false);
        }
      },
      prefill: {
        email: currentUser.email || "",
      },
      theme: {
        color: "#F5A623",
      },
      modal: {
        ondismiss: function () {
          setIsProcessingPay(false);
        }
      }
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
  };

  // Dot calculation
  let realIdx = currentIndex - CARDS_VISIBLE;
  if (realIdx < 0) realIdx = totalReal - 1;
  if (realIdx >= totalReal) realIdx = 0;
  const totalPages = Math.ceil(totalReal / CARDS_VISIBLE);
  const activePage = Math.floor(realIdx / CARDS_VISIBLE) % totalPages;

  const goToPage = (page) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex(CARDS_VISIBLE + page * CARDS_VISIBLE);
  };

  const slideW = 100 / CARDS_VISIBLE;
  const tx = -(currentIndex * slideW);

  return (
    <section className="section pc-section" id="premium-campaigns">
      <div className="container">

        {/* Header */}
        <div className="pc-header">
          <div className="pc-header-left">
            <div className="pc-eyebrow">
              <span className="pc-eyebrow-diamond">◆</span>
              <span className="pc-eyebrow-text">Premium Campaigns</span>
              <span className="pc-eyebrow-diamond">◆</span>
            </div>
            <h2 className="pc-heading">Exclusive brand collaborations</h2>
            <p className="pc-subheading">
              Hand-picked campaigns from India's most prestigious brands — premium budgets, high-impact deliverables.
            </p>
          </div>
          <div className="pc-header-right">
            {isLoadingCamps ? (
              <div className="pc-live-count"><i className="fas fa-circle-notch fa-spin"></i></div>
            ) : (
              <div className="pc-live-count">
                <span className="pc-live-num">{totalReal}</span>
                <span className="pc-live-label">Live Now</span>
              </div>
            )}
          </div>
        </div>

        {/* Slider */}
        <div
          className={`pc-slider ${(!currentUser || !isPremium) ? 'pc-locked-state' : ''}`}
          onMouseEnter={pauseAuto}
          onMouseLeave={resumeAuto}
        >
          {isLoadingCamps ? (
            <div style={{ padding: '80px 0', textAlign: 'center', color: '#a3a093' }}>
              <i className="fas fa-spinner fa-spin fa-2x" style={{ marginBottom: '16px' }}></i>
              <p>Fetching active campaigns from database...</p>
            </div>
          ) : totalReal === 0 ? (
            <div style={{ padding: '80px 0', textAlign: 'center', color: '#a3a093', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '20px' }}>
              <i className="fas fa-box-open fa-2x" style={{ marginBottom: '16px', opacity: 0.5 }}></i>
              <h3>No Campaigns Live</h3>
              <p>Check back later for new premium campaigns from brands.</p>
            </div>
          ) : (
            <>
              {(!currentUser || !isPremium) && (
                <div className="pc-lock-overlay">
                  <div className="pc-lock-card">
                    <div className="pc-lock-icon"><i className="fas fa-lock" /></div>
                    <h3>Premium Access Required</h3>
                    <p>Unlock our exclusive database of high-paying brand campaigns and pitch directly to marketing teams.</p>
                    <button className="pc-btn-pay" onClick={handlePayment} disabled={isProcessingPay}>
                      {isProcessingPay ? <i className="fas fa-spinner fa-spin" /> : 'Subscribe to Unlock - ₹99'}
                    </button>
                  </div>
                </div>
              )}

              <button className="pc-arrow pc-arrow-left" onClick={goPrev} aria-label="Previous">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M10 3 L5 8 L10 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button className="pc-arrow pc-arrow-right" onClick={goNext} aria-label="Next">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M6 3 L11 8 L6 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <div className="pc-viewport">
                <div className="pc-blur-left" />
                <div className="pc-blur-right" />

                <div
                  className="pc-track"
                  style={{
                    transform: `translateX(${tx}%)`,
                    transition: isTransitioning ? 'transform 0.6s cubic-bezier(0.4,0,0.2,1)' : 'none',
                  }}
                  onTransitionEnd={handleTransitionEnd}
                >
                  {cloned.map((c, i) => (
                    <PremiumCard key={`${c.brand}-${i}`} campaign={c} index={i} onApply={handleApplyClick} />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Dots */}
        <div className="pc-dots">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              className={`pc-dot ${i === activePage ? 'pc-dot--active' : ''}`}
              onClick={() => goToPage(i)}
              aria-label={`Go to page ${i + 1}`}
            />
          ))}
        </div>

        {/* --- Application Modal --- */}
        {isModalOpen && selectedCampaign && (
          <div className="pc-modal-overlay" onClick={() => !isSubmitting && setIsModalOpen(false)}>
            <div className="pc-modal-content" onClick={e => e.stopPropagation()}>

              <button className="pc-modal-close" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>
                <i className="fas fa-times" />
              </button>

              {submitSuccess ? (
                <div className="pc-modal-success">
                  <div className="pc-success-icon"><i className="fas fa-check" /></div>
                  <h2>Pitch Sent!</h2>
                  <p>Your profile data has been sent securely to <strong>{selectedCampaign.brand}</strong>.</p>
                </div>
              ) : (
                <>
                  <div className="pc-modal-header">
                    <img src={selectedCampaign.brandLogo} alt={selectedCampaign.brand} className="pc-modal-logo" />
                    <div>
                      <h3>Pitch to {selectedCampaign.brand}</h3>
                      <p>Applying for: {selectedCampaign.role}</p>
                    </div>
                  </div>

                  <div className="pc-modal-body">
                    <div className="pc-modal-info">
                      <i className="fas fa-info-circle" />
                      <span>Your complete A|Collab profile (including verified Instagram insights) will be shared automatically.</span>
                    </div>

                    <div className="pc-modal-field">
                      <label>Add a custom message (Optional)</label>
                      <textarea
                        placeholder={`Explain why you're a perfect fit for ${selectedCampaign.brand}...`}
                        value={pitchMessage}
                        onChange={(e) => setPitchMessage(e.target.value)}
                        rows={4}
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div className="pc-modal-footer">
                    <button className="pc-btn-cancel" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>
                      Cancel
                    </button>
                    <button className="pc-btn-submit" onClick={submitApplication} disabled={isSubmitting}>
                      {isSubmitting ? <i className="fas fa-spinner fa-spin" /> : 'Send Pitch'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
