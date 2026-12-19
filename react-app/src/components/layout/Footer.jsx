import { Link } from 'react-router-dom';
import acollalogo from '../../assets/acollalogo.png';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-copy">
            <Link to="/" className="brand">
              <img src={acollalogo} alt="A Collab Media logo" style={{ height: 'auto', width: '120px' }} />
            </Link>
            <p style={{ marginTop: '18px' }}>
              Helping creators get hired and helping brands find, shortlist, and manage the right creators for every campaign.
            </p>
            {/* Social links are temporarily hidden while the site is in single-page mode. */}
          </div>

          <div>
            <h3 className="footer-title">Navigate</h3>
            <div className="footer-links">
              <a href="/#top">Creator Showcase</a>
              <a href="/#why">Why Join</a>
              <a href="/#how">How it Works</a>
              <a href="/#results">Ready to Join?</a>
            </div>
          </div>

          <div>
            <h3 className="footer-title">Contact</h3>
            <div className="footer-links">
              <span>acollabmedia@gmail.com</span>
              <span>+91 9999200004</span>
              <span>@acollabmedia</span>
            </div>
          </div>

          <div>
            <h3 className="footer-title">Legal</h3>
            <div className="footer-links">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Creator Guidelines</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-note">© {year} A Collab Media. All rights reserved.</div>
          <div className="footer-note">Made with <span style={{ color: '#f87171' }}>♥</span> for creators</div>
        </div>
      </div>
    </footer>
  );
}
