import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Only the fixed reading indicator responds to scroll; content never moves or fades.
export default function ScrollMotion() {
  const { pathname } = useLocation()
  useEffect(() => {
    const root = document.documentElement
    const bar = document.querySelector('.nav-reading-progress > span')
    let frame = 0
    const schedule = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const max = root.scrollHeight - window.innerHeight
        const progress = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0
        bar?.style.setProperty('transform', `scaleX(${progress})`)
      })
    }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null
    if (document.querySelector('.app')) resize?.observe(document.querySelector('.app'))
    schedule()
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      resize?.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [pathname])
  return null
}
