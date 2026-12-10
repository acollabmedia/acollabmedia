import React, { useState, useEffect } from 'react';
import { db, storage } from '../../lib/firebase.js';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useAuth } from '../../contexts/AuthContext.jsx';

export default function CreatorSetupModal({ isOpen, onClose, onSaveSuccess }) {
  const { currentUser } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [editForm, setEditForm] = useState({
    profilePhoto: '',
    location: '',
    primaryNiche: '',
    skillsStr: '',
    portfolioImages: ['', '', '', ''],
    bioText: ''
  });

  useEffect(() => {
    if (isOpen && currentUser) {
      const fetchProfileData = async () => {
        try {
          const userDocRef = doc(db, 'creators', currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            if (data.profileData) {
              setEditForm({
                profilePhoto: data.profileData.profilePhoto || '',
                location: data.profileData.location || '',
                primaryNiche: data.profileData.primaryNiche || '',
                skillsStr: data.profileData.skills?.join(', ') || '',
                portfolioImages: data.profileData.portfolioImages?.length === 4
                  ? data.profileData.portfolioImages
                  : ['', '', '', ''],
                bioText: data.profileData.bioText || ''
              });
            }
          }
        } catch (err) {
          console.error("Failed to load profile data:", err);
        }
      };
      fetchProfileData();
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const skillsArr = editForm.skillsStr.split(',').map(s => s.trim()).filter(s => s);
      const cleanPortfolio = editForm.portfolioImages.map(img => img.trim());
      const payload = {
        profilePhoto: editForm.profilePhoto,
        location: editForm.location,
        primaryNiche: editForm.primaryNiche,
        skills: skillsArr,
        portfolioImages: cleanPortfolio,
        bioText: editForm.bioText
      };
      const userDocRef = doc(db, 'creators', currentUser.uid);
      await setDoc(userDocRef, { profileData: payload }, { merge: true });
      if (onSaveSuccess) onSaveSuccess(payload);
      onClose();
    } catch (err) {
      console.error("Failed to save profile:", err);
      alert("Failed to save profile changes.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploadingPhoto(true);
    try {
      const fileRef = ref(storage, `profilePhotos/${currentUser.uid}_${Date.now()}`);
      await uploadBytes(fileRef, file);
      const downloadURL = await getDownloadURL(fileRef);
      setEditForm(prev => ({ ...prev, profilePhoto: downloadURL }));
    } catch (err) {
      console.error("Error uploading photo:", err);
      alert("Failed to upload photo.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const updatePortfolioSlot = (index, value) => {
    const next = [...editForm.portfolioImages];
    next[index] = value;
    setEditForm({ ...editForm, portfolioImages: next });
  };

  const inputStyle = {
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '10px',
    color: '#f0f4ff',
    padding: '10px 14px',
    fontSize: '0.88rem',
    fontFamily: 'inherit',
    outline: 'none',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#64748b',
    marginBottom: '6px',
  };

  return (
    <div
      onClick={() => !isSaving && onClose()}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px',
        boxSizing: 'border-box',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'linear-gradient(160deg, #12162b 0%, #1a1040 100%)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '20px',
          padding: '32px',
          width: '100%',
          maxWidth: '860px',
          boxSizing: 'border-box',
          position: 'relative',
          boxShadow: '0 40px 100px rgba(0,0,0,0.6)',
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          disabled={isSaving}
          style={{
            position: 'absolute', top: '16px', right: '16px',
            width: '34px', height: '34px', borderRadius: '50%',
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.12)',
            color: '#94a3b8', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.9rem',
          }}
        >
          <i className="fas fa-times" />
        </button>

        {/* Header */}
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ margin: '0 0 4px', fontSize: '1.4rem', fontWeight: 800, color: '#fff' }}>
            Creator Database Setup
          </h2>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b' }}>
            Build out your profile to attract higher-tier brand opportunities.
          </p>
        </div>

        {/* Body — two equal columns */}
        <form onSubmit={handleSaveProfile}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px', alignItems: 'start' }}>

            {/* ── LEFT COLUMN ── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>

              <div>
                <label style={labelStyle}>Profile Photo</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    style={{ ...inputStyle, flex: 1 }}
                    value={editForm.profilePhoto}
                    onChange={e => setEditForm({ ...editForm, profilePhoto: e.target.value })}
                    placeholder="https://... or upload"
                  />
                  <label 
                    style={{
                      background: 'rgba(255,255,255,0.1)', color: '#fff', padding: '0 14px', borderRadius: '10px', 
                      cursor: isUploadingPhoto ? 'not-allowed' : 'pointer', fontSize: '0.9rem', 
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      opacity: isUploadingPhoto ? 0.6 : 1, transition: 'background 0.2s', border: '1px solid rgba(255,255,255,0.15)'
                    }}
                  >
                    {isUploadingPhoto ? <i className="fas fa-spinner fa-spin" /> : <i className="fas fa-upload" />}
                    <input 
                      type="file" 
                      accept="image/*" 
                      style={{ display: 'none' }} 
                      onChange={handlePhotoUpload} 
                      disabled={isUploadingPhoto} 
                    />
                  </label>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={labelStyle}>Base Location</label>
                  <input
                    type="text"
                    style={inputStyle}
                    value={editForm.location}
                    onChange={e => setEditForm({ ...editForm, location: e.target.value })}
                    placeholder="e.g. Mumbai, India"
                  />
                </div>
                <div>
                  <label style={labelStyle}>Primary Niche</label>
                  <input
                    type="text"
                    style={inputStyle}
                    value={editForm.primaryNiche}
                    onChange={e => setEditForm({ ...editForm, primaryNiche: e.target.value })}
                    placeholder="e.g. Tech & Hardware"
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Custom Profile Bio</label>
                <textarea
                  style={{ ...inputStyle, height: '90px', resize: 'none' }}
                  value={editForm.bioText}
                  onChange={e => setEditForm({ ...editForm, bioText: e.target.value })}
                  placeholder="Introduce yourself to brands..."
                />
              </div>

              <div>
                <label style={labelStyle}>Skills (comma separated)</label>
                <input
                  type="text"
                  style={inputStyle}
                  value={editForm.skillsStr}
                  onChange={e => setEditForm({ ...editForm, skillsStr: e.target.value })}
                  placeholder="e.g. Video Editing, Comedy, Scripting"
                />
              </div>
            </div>

            {/* ── RIGHT COLUMN ── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 }}>
              <div>
                <p style={{ ...labelStyle, marginBottom: '2px' }}>4-Panel Portfolio Links</p>
                <p style={{ fontSize: '0.78rem', color: '#475569', margin: '0 0 12px' }}>
                  Paste direct URLs to images of your best brand work.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {editForm.portfolioImages.map((img, i) => (
                  <div key={i}>
                    <label style={labelStyle}>Slot {i + 1}</label>
                    <input
                      type="text"
                      style={{ ...inputStyle, color: '#f5a623' }}
                      value={img}
                      onChange={e => updatePortfolioSlot(i, e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Save button */}
          <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <button
              type="submit"
              disabled={isSaving}
              style={{
                width: '100%',
                padding: '13px',
                background: '#f5a623',
                color: '#0f0900',
                border: 'none',
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '1rem',
                fontFamily: 'inherit',
                cursor: isSaving ? 'not-allowed' : 'pointer',
                opacity: isSaving ? 0.7 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              {isSaving
                ? <><i className="fas fa-spinner fa-spin" /> Saving to Database...</>
                : <><i className="fas fa-save" /> Save Profile Setup</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
