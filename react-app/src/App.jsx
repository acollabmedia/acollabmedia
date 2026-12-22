import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CreatorLanding from './pages/CreatorLanding/CreatorLanding.jsx';
import CreatorDetail from './pages/CreatorDetail/CreatorDetail.jsx';
import ForBrandsPage from './pages/ForBrands/ForBrandsPage.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/creators/:slug" element={<CreatorDetail />} />
        <Route path="/influencer-marketing-agency-india" element={<ForBrandsPage />} />
        <Route path="*" element={<CreatorLanding />} />
      </Routes>
    </Router>
  );
}
