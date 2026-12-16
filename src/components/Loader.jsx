import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { site } from '../data/site'
import { reducedMotion } from '../lib/motion'

/** First-visit loader: a counter that tracks real asset loading, then a curtain lift. */
export default function Loader({ onDone }) {
  const [pct, setPct] = useState(0)
  const [show, setShow] = useState(true)

  useEffect(() => {
    if (reducedMotion()) { setShow(false); onDone?.(); return }
    let target = 30, cur = 0, raf
    const fonts = document.fonts?.ready || Promise.resolve()
    const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true })))
    fonts.then(() => (target = Math.max(target, 70)))
    Promise.race([Promise.all([fonts, loaded]), new Promise((r) => setTimeout(r, 3500))]).then(() => (target = 100))
    const tick = () => {
      cur += (target - cur) * 0.08 + 0.2
      if (cur >= 99.5 && target === 100) { setPct(100); setTimeout(() => { setShow(false); onDone?.() }, 350); return }
      setPct(Math.min(cur, target)); raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[110] flex flex-col justify-between bg-ink p-[clamp(20px,4vw,56px)]"
          exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
          aria-live="polite" aria-label="Loading"
        >
          <div className="flex justify-between text-sm text-mute">
            <span>{site.role}</span><span>{site.base}</span>
          </div>
          <div className="overflow-hidden">
            <motion.p className="display text-[clamp(56px,12vw,200px)]" initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}>
              {site.name.split(' ')[0]} <em className="text-gold">{site.name.split(' ').slice(1).join(' ')}</em>
            </motion.p>
          </div>
          <div>
            <div className="mb-4 flex items-end justify-between">
              <span className="text-sm text-mute">Loading the reel</span>
              <span className="display text-5xl tabular-nums">{String(Math.round(pct)).padStart(3, '0')}</span>
            </div>
            <div className="h-px w-full bg-ivory/10"><div className="h-px bg-gold" style={{ width: `${pct}%` }} /></div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
