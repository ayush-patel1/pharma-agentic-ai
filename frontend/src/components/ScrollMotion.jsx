import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Explicit visual targets keep forms, chat messages, and live analysis
// controls stable even while the rest of a page is animated.
const targets = [
  '.nr-source-band', '.nr-section-intro', '.nr-feature-card',
  '.nr-process-heading', '.nr-process-card', '.nr-process-detail',
  '.nr-spotlight-copy', '.nr-console', '.nr-faq-layout > div:first-child',
  '.nr-faq-item', '.nr-bottom-inner',
  '.workspace-metrics-grid > *', '.action-hub-grid > *',
  '.runs-history-card', '.investigation-target-banner', '.claim-card',
  '.concordance-card', '.research-gaps-card', '.limitations-card',
  '.method-source', '.method-heading', '.method-steps > li',
  '.method-limits-inner', '.method-action-inner',
  '.paper-clinical-card', '.metric-box', '.next-steps-hub-banner',
  '.report-publication-section', '.report-sheet-wrapper', '.empty-sheet',
  '.node-inspector-card',
  '.footer-top-action', '.footer-redesign-grid > *',
].join(',')

export default function ScrollMotion() {
  const { pathname } = useLocation()
  useEffect(() => {
    const root = document.documentElement
    const main = document.getElementById('main-content')
    const footer = document.querySelector('.site-footer')
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let observer, mutations, resize, frame = 0
    let seen = new WeakSet()

    function updateScroll() {
      frame = 0
      const max = Math.max(0, root.scrollHeight - window.innerHeight)
      const progress = max ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      root.style.setProperty('--reading-progress', String(progress))
      if (!media.matches && pathname === '/') {
        root.style.setProperty('--hero-parallax', Math.min(window.scrollY * 0.12, 100) + 'px')
      } else {
        root.style.removeProperty('--hero-parallax')
      }
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(updateScroll) }
    function watch(element) {
      if (!observer || seen.has(element)) return
      seen.add(element)
      const rect = element.getBoundingClientRect()
      // Existing, visible above-fold content does not jump on page load.
      if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) return
      observer.observe(element)
    }
    function scan(node) {
      if (!(node instanceof Element)) return
      if (node.matches(targets)) watch(node)
      node.querySelectorAll(targets).forEach(watch)
    }
    function stopReveals() {
      observer?.disconnect()
      mutations?.disconnect()
      document.querySelectorAll('.scroll-revealed').forEach(el => {
        el.classList.remove('scroll-revealed')
        el.style.removeProperty('--reveal-delay')
      })
      seen = new WeakSet()
    }
    function configure() {
      stopReveals()
      if (media.matches || !('IntersectionObserver' in window)) {
        observer = undefined
        schedule()
        return
      }
      observer = new IntersectionObserver(entries => {
        // Stagger only elements entering at the same moment, not long lists.
        const entering = entries.filter(entry => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        entering.forEach((entry, index) => {
          const el = entry.target
          observer.unobserve(el)
          if (el.matches(':focus-within')) return
          el.style.setProperty('--reveal-delay', Math.min(index * 55, 165) + 'ms')
          el.classList.add('scroll-revealed')
        })
      }, { threshold: 0.04, rootMargin: '0px 0px -5% 0px' })
      if (main) scan(main)
      if (footer && !main?.querySelector('.route-loading')) scan(footer)
      // Routes mount lazily, and research results can arrive asynchronously.
      mutations = new MutationObserver(records => {
        records.forEach(record => record.addedNodes.forEach(scan))
        if (footer && !main?.querySelector('.route-loading')) scan(footer)
      })
      if (main) mutations.observe(main, { childList: true, subtree: true })
      schedule()
    }
    function finishReveal(event) {
      if (event.animationName === 'research-scroll-reveal') {
        event.target.classList.remove('scroll-revealed')
        event.target.style.removeProperty('--reveal-delay')
      }
    }
    document.addEventListener('animationend', finishReveal)
    document.addEventListener('animationcancel', finishReveal)
    configure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    media.addEventListener('change', configure)
    if ('ResizeObserver' in window) {
      resize = new ResizeObserver(schedule)
      if (main) resize.observe(main)
      if (footer) resize.observe(footer)
    }
    return () => {
      stopReveals()
      document.removeEventListener('animationend', finishReveal)
      document.removeEventListener('animationcancel', finishReveal)
      resize?.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      media.removeEventListener('change', configure)
      if (frame) cancelAnimationFrame(frame)
      root.style.removeProperty('--reading-progress')
      root.style.removeProperty('--hero-parallax')
    }
  }, [pathname])
  return null
}
