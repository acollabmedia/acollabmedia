import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CreatorLanding from './pages/CreatorLanding/CreatorLanding.jsx';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="*" element={<CreatorLanding />} />
      </Routes>
    </Router>
  );
}
