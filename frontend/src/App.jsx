import { lazy, Suspense, useLayoutEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollMotion from './components/ScrollMotion'
import './App.css'
import './pages/About.css'
import './pages/Workspace.css'
import './pages/Analyzer.css'
import './pages/EvidenceExplorer.css'
import './pages/ResearchChat.css'
import './pages/KnowledgeGraph.css'
import './pages/ReportsPage.css'
import './pages/HomeImmersive.css'

const Home = lazy(() => import('./pages/HomeImmersive'))
const About = lazy(() => import('./pages/About'))
const Workspace = lazy(() => import('./pages/Workspace'))
const Analyzer = lazy(() => import('./pages/Analyzer'))
const EvidenceExplorer = lazy(() => import('./pages/EvidenceExplorer'))
const ResearchChat = lazy(() => import('./pages/ResearchChat'))
const KnowledgeGraph = lazy(() => import('./pages/KnowledgeGraph'))
const ReportsPage = lazy(() => import('./pages/ReportsPage'))

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useLayoutEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ScrollMotion />
      <div className="app">
        <Navbar />
        <main id="main-content" className="main-content">
          <Suspense fallback={<div className="route-loading" role="status">Loading workspace…</div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/workspace" element={<Workspace />} />
              <Route path="/analyzer" element={<Analyzer />} />
              <Route path="/evidence" element={<EvidenceExplorer />} />
              <Route path="/chat" element={<ResearchChat />} />
              <Route path="/graph" element={<KnowledgeGraph />} />
              <Route path="/reports" element={<ReportsPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
