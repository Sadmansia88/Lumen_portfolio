import { createContext, useContext, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger, reducedMotion } from '../lib/motion'

const LenisCtx = createContext(null)
export const useLenis = () => useContext(LenisCtx)

/** Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync. */
export default function SmoothScroll({ children }) {
  const [lenis, setLenis] = useState(null)
  const raf = useRef()

  useEffect(() => {
    if (reducedMotion()) return
    const l = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true })
    l.on('scroll', ScrollTrigger.update)
    raf.current = (time) => l.raf(time * 1000)
    gsap.ticker.add(raf.current)
    gsap.ticker.lagSmoothing(0)
    setLenis(l)
    return () => { gsap.ticker.remove(raf.current); l.destroy(); setLenis(null) }
  }, [])

  return <LenisCtx.Provider value={lenis}>{children}</LenisCtx.Provider>
}

/** Scroll to top instantly (used between page transitions). */
export function scrollTop(lenis) {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  else window.scrollTo(0, 0)
}
