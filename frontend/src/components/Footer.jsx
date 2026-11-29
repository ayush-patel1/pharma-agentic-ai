import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="site-footer" aria-label="Site footer">
      <div className="footer-main">
        <div className="container footer-abstract-wrap">
          <Link to="/" className="footer-brand-link" aria-label="NeuroRepurpose AI — home">
            <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
              <circle cx="18" cy="18" r="15" fill="none" stroke="#527c76" strokeWidth="1.4" />
              <circle cx="18" cy="18" r="7" fill="#244b80" opacity=".9" />
              <circle cx="18" cy="3" r="2.5" fill="#527c76" />
              <circle cx="33" cy="18" r="2.5" fill="#9a7895" />
            </svg>
            <span className="footer-logo-text">Neuro<span className="accent">Repurpose</span><span className="tag">AI</span></span>
          </Link>
          <p className="footer-tagline">Advancing therapeutic discovery through evidence-driven exploration.</p>
          <nav className="footer-abstract-links" aria-label="Footer navigation">
            <Link to="/about">About</Link><Link to="/workspace">Research</Link><Link to="/reports">Reports</Link>
          </nav>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p className="footer-copyright">&copy; {new Date().getFullYear()} NeuroRepurpose AI. All rights reserved.</p>
          <Link to="/about" className="footer-legal-link">Research disclaimer</Link>
        </div>
      </div>
    </footer>
  )
}
