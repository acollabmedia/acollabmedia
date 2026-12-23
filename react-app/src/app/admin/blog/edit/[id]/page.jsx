import AdminGate from '@/views/Admin/AdminGate.jsx';
import BlogEditorPage from '@/views/Admin/BlogEditorPage.jsx';

export const metadata = {
  title: 'Edit Blog Post | A Collab Media',
  description: 'Edit an A Collab Media blog post.',
  robots: { index: false, follow: false },
};

export default async function AdminEditBlogPostPage({ params }) {
  const { id } = await params;
  return (
    <AdminGate>
      <BlogEditorPage id={id} />
    </AdminGate>
  );
}
