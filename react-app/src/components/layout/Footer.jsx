import acollalogo from '../../assets/acollalogo.png';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-copy">
            <a href="#top" className="brand">
              <img src={acollalogo} alt="A Collab Media logo" style={{ height: 'auto', width: '120px' }} />
            </a>
            <p style={{ marginTop: '18px' }}>
              Helping creators get hired and helping brands find, shortlist, and manage the right creators for every campaign.
            </p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
              <a href="mailto:hello@acollabmedia.com?subject=Instagram%20Inquiry" className="social-btn"><i className="fab fa-instagram"></i></a>
              <a href="mailto:hello@acollabmedia.com?subject=LinkedIn%20Inquiry" className="social-btn"><i className="fab fa-linkedin-in"></i></a>
              <a href="mailto:hello@acollabmedia.com?subject=WhatsApp%20Inquiry" className="social-btn"><i className="fab fa-whatsapp"></i></a>
            </div>
          </div>

          <div>
            <h3 className="footer-title">Navigate</h3>
            <div className="footer-links">
              <a href="#top"><i className="fas fa-chevron-right" style={{ fontSize: '.6rem', color: 'var(--accent)' }}></i> Creator Showcase</a>
              <a href="#campaign-board"><i className="fas fa-chevron-right" style={{ fontSize: '.6rem', color: 'var(--accent)' }}></i> Campaign Board</a>
              <a href="#how-it-works"><i className="fas fa-chevron-right" style={{ fontSize: '.6rem', color: 'var(--accent)' }}></i> How it Works</a>
              <a href="#brands"><i className="fas fa-chevron-right" style={{ fontSize: '.6rem', color: 'var(--accent)' }}></i> For Brands</a>
            </div>
          </div>

          <div>
            <h3 className="footer-title">Contact</h3>
            <div className="footer-links">
              <a href="mailto:acollabmedia@gmail.com"><i className="fas fa-envelope" style={{ fontSize: '.7rem', color: 'var(--accent)' }}></i> acollabmedia@gmail.com</a>
              <a href="tel:+919999200004"><i className="fas fa-phone" style={{ fontSize: '.7rem', color: 'var(--accent)' }}></i> +91 9999200004</a>
              <a href="mailto:acollabmedia@gmail.com?subject=Social%20Handle%20Request"><i className="fab fa-instagram" style={{ fontSize: '.7rem', color: 'var(--accent)' }}></i> @acollabmedia</a>
            </div>
          </div>

          <div>
            <h3 className="footer-title">Legal</h3>
            <div className="footer-links">
              <a href="mailto:acollabmedia@gmail.com?subject=Privacy%20Policy%20Request">Privacy Policy</a>
              <a href="mailto:acollabmedia@gmail.com?subject=Terms%20of%20Service%20Request">Terms of Service</a>
              <a href="mailto:acollabmedia@gmail.com?subject=Creator%20Guidelines%20Request">Creator Guidelines</a>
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
