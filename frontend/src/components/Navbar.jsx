import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import './Navbar.css'
import UiIcon from './UiIcon'

const navigation = [
  ['Overview', '/', 'home'], ['Analyzer', '/analyzer', 'search'], ['Evidence', '/evidence', 'file'],
  ['Research chat', '/chat', 'chat'], ['Target graph', '/graph', 'graph'], ['Reports', '/reports', 'report'], ['About', '/about', 'info'],
]

export function BrandMark() {
  return <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true" className="brand-svg">
    <circle cx="18" cy="18" r="15" fill="none" stroke="#527c76" strokeWidth="1.4"/>
    <ellipse cx="18" cy="18" rx="12" ry="7" transform="rotate(-37 18 18)" fill="none" stroke="#b5f5ce" strokeWidth="1.3"/>
    <ellipse cx="18" cy="18" rx="12" ry="7" transform="rotate(37 18 18)" fill="none" stroke="#7fb9ae" strokeWidth="1.3"/>
    <circle cx="18" cy="18" r="4" fill="#b5f5ce"/>
    <circle cx="18" cy="3" r="2.5" fill="#b5f5ce"/><circle cx="33" cy="18" r="2" fill="#7fb9ae"/>
  </svg>
}

export default function Navbar() {
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const navRef = useRef(null)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 18)
    update(); window.addEventListener("scroll", update, {passive:true})
    return () => window.removeEventListener("scroll", update)
  }, [])
  useEffect(() => setOpen(false), [location.pathname])
  useEffect(() => {
    if (!open) return
    const onKey = event => {
      if (event.key === 'Escape') {
        setOpen(false)
        document.getElementById('nav-menu-toggle')?.focus()
      }
    }
    const outside = event => { if (!navRef.current?.contains(event.target)) setOpen(false) }
    const resize = () => { if (window.innerWidth > 1180) setOpen(false) }
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', outside)
    window.addEventListener('resize', resize)
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', outside); window.removeEventListener('resize', resize) }
  }, [open])
  return <>
    <a href="#main-content" className="skip-link">Skip to main content</a>
    <nav ref={navRef} className={`site-navbar ${scrolled ? "is-scrolled" : ""} ${open ? "menu-expanded" : ""}`} aria-label="Main navigation">
      <div className="nav-reading-progress" aria-hidden="true"><span /></div>
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand" aria-label="NeuroRepurpose AI — home">
          <BrandMark />
          <div className="brand-text-block">
            <span className="brand-name">Neuro<span className="brand-highlight">Repurpose</span><span className="brand-version-tag">AI</span></span>
            <span className="brand-sub">Precision pharma intelligence</span>
          </div>
        </Link>
        <button id="nav-menu-toggle" className="nav-menu-toggle" type="button" aria-expanded={open} aria-controls="site-navigation" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setOpen(value => !value)}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">{open ? <path d="M6 6l12 12M18 6L6 18"/> : <path d="M4 6h16M4 12h16M4 18h16"/>}</svg>
        </button>
        <div id="site-navigation" className={`navbar-nav-links ${open ? 'is-open' : ''}`}>
          {navigation.map(([label, path, icon]) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)} className={({isActive}) => `nav-menu-link ${isActive ? 'is-active' : ''}`}><UiIcon name={icon} size={17}/><span>{label}</span></NavLink>)}
          <NavLink to="/workspace" onClick={() => setOpen(false)} className={({isActive}) => `navbar-cta ${isActive ? 'is-active' : ''}`}><UiIcon name="workspace" size={17}/> Workspace <svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></NavLink>
        </div>
      </div>
    </nav>
  </>
}
