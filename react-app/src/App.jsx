import { AuthProvider } from './contexts/AuthContext.jsx';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import AuthModal from './components/ui/AuthModal.jsx';
import CreatorLanding from './pages/CreatorLanding/CreatorLanding.jsx';
import CreatorMarketplace from './pages/CreatorMarketplace/CreatorMarketplace.jsx';
import CreatorProfile from './pages/CreatorProfile/CreatorProfile.jsx';
import JobDetails from './pages/JobDetails/JobDetails.jsx';
import BrandDashboard from './pages/BrandDashboard/BrandDashboard.jsx';
import BrandCreators from './pages/BrandCreators/BrandCreators.jsx';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AuthModal />
        <Routes>
          <Route path="/" element={<CreatorLanding />} />
          <Route path="/creator/marketplace" element={<CreatorMarketplace />} />
          <Route path="/creator/profile" element={<CreatorProfile />} />
          <Route path="/campaign/:id" element={<JobDetails />} />

          <Route path="/brand/dashboard" element={<BrandDashboard />} />
          <Route path="/brand/creators" element={<BrandCreators />} />

          {/* Catch-All Route for undefined URLs */}
          <Route path="*" element={
            <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0f172a', color: 'white' }}>
              <h1 style={{ fontSize: '4rem', marginBottom: '1rem', color: '#ef4444' }}>404</h1>
              <p style={{ color: '#94a3b8', fontSize: '1.2rem', marginBottom: '2rem' }}>The page you are looking for does not exist.</p>
              <Link to="/" style={{ padding: '0.8rem 2rem', background: '#3b82f6', color: '#fff', textDecoration: 'none', borderRadius: '50px', fontWeight: '600' }}>
                Return Home
              </Link>
            </div>
          } />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
