import AdminGate from '@/views/Admin/AdminGate.jsx';
import BlogAnalyticsPage from '@/views/Admin/BlogAnalyticsPage.jsx';

export const metadata = {
  title: 'Blog Analytics | A Collab Media',
  description: 'Analyze blog article views and clicks.',
  robots: { index: false, follow: false },
};

export default function AdminBlogAnalyticsPage() {
  return (
    <AdminGate>
      <BlogAnalyticsPage />
    </AdminGate>
  );
}
