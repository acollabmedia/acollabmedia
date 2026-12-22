import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CreatorLanding from './pages/CreatorLanding/CreatorLanding.jsx';
import CreatorDetail from './pages/CreatorDetail/CreatorDetail.jsx';
import ForBrandsPage from './pages/ForBrands/ForBrandsPage.jsx';
import BlogListPage from './pages/Blog/BlogListPage.jsx';
import BlogPostPage from './pages/Blog/BlogPostPage.jsx';
import AdminGate from './pages/Admin/AdminGate.jsx';
import BlogAdminPage from './pages/Admin/BlogAdminPage.jsx';
import BlogEditorPage from './pages/Admin/BlogEditorPage.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/creators/:slug" element={<CreatorDetail />} />
        <Route path="/influencer-marketing-agency-india" element={<ForBrandsPage />} />
        <Route path="/blog" element={<BlogListPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/admin/blog" element={<AdminGate><BlogAdminPage /></AdminGate>} />
        <Route path="/admin/blog/new" element={<AdminGate><BlogEditorPage /></AdminGate>} />
        <Route path="/admin/blog/edit/:id" element={<AdminGate><BlogEditorPage /></AdminGate>} />
        <Route path="*" element={<CreatorLanding />} />
      </Routes>
    </Router>
  );
}
