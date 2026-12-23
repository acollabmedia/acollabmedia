import AdminGate from '@/views/Admin/AdminGate.jsx';
import BlogAdminPage from '@/views/Admin/BlogAdminPage.jsx';

export const metadata = {
  title: 'Blog Dashboard | A Collab Media',
  description: 'Manage A Collab Media blog posts, publishing and SEO.',
  robots: { index: false, follow: false },
};

export default function AdminBlogPage() {
  return (
    <AdminGate>
      <BlogAdminPage />
    </AdminGate>
  );
}
