import AdminGate from '@/views/Admin/AdminGate.jsx';
import BlogEditorPage from '@/views/Admin/BlogEditorPage.jsx';

export const metadata = {
  title: 'New Blog Post | A Collab Media',
  description: 'Create a new A Collab Media blog post.',
  robots: { index: false, follow: false },
};

export default function AdminNewBlogPostPage() {
  return (
    <AdminGate>
      <BlogEditorPage />
    </AdminGate>
  );
}
