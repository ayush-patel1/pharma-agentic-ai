import { Link } from 'react-router-dom'
import { BrandMark } from './Navbar'
import './Footer.css'
import UiIcon from './UiIcon'

const toolLinks = [['Workspace','/workspace'],['Drug analyzer','/analyzer'],['Evidence explorer','/evidence'],['Research chat','/chat'],['Target graph','/graph'],['Reports','/reports']]

export default function Footer(){
  return <footer className="site-footer" aria-label="Site footer">
    <div className="container footer-top-action"><div><span>NEUROREPURPOSE AI / RESEARCH PLATFORM</span><h2>Keep discovery moving.</h2></div><Link to="/workspace" className="footer-action-button">Open workspace <UiIcon name="arrow" size={18}/></Link></div>
    <div className="container footer-redesign-grid">
      <div className="footer-brand-column">
        <Link to="/" className="footer-brand-link" aria-label="NeuroRepurpose AI — home"><BrandMark/><span className="footer-logo-text">Neuro<span className="accent">Repurpose</span><span className="tag">AI</span></span></Link>
        <p className="footer-tagline">Precision pharma intelligence. Explore evidence, connect insights, and investigate new therapeutic possibilities.</p>
        <span className="footer-research-label"><span aria-hidden="true"/> Research &amp; discovery platform</span>
      </div>
      <div className="footer-links-column"><h3>Research tools</h3>{toolLinks.map(([label,path]) => <Link key={path} to={path}>{label}</Link>)}</div>
      <div className="footer-links-column"><h3>Explore</h3><Link to="/">Overview</Link><Link to="/about">About &amp; methodology</Link><Link to="/workspace">Start an investigation</Link></div>
      <div className="footer-disclaimer-column"><h3>Research disclaimer</h3><p>NeuroRepurpose AI is an exploratory research tool. Its outputs are not medical advice and are not a substitute for clinical evaluation or expert review.</p></div>
    </div>
    <div className="footer-bottom"><div className="container footer-bottom-inner"><p className="footer-copyright">&copy; {new Date().getFullYear()} NeuroRepurpose AI. All rights reserved.</p><div className="footer-bottom-actions"><Link to="/about" className="footer-legal-link">Methodology &amp; disclaimer</Link><button type="button" onClick={()=>window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})}>Back to top ↑</button></div></div></div>
  </footer>
}
