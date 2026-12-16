import { useEffect, useLayoutEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

export const EASE = 'expo.out'
export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useReducedMotion() {
  const [r, setR] = useState(reducedMotion)
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setR(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return r
}

/**
 * Scroll-reveal everything inside `ref` that carries a data attribute:
 *  data-reveal          → fade + rise
 *  data-reveal="img"    → curtain clip reveal + slow scale settle
 *  data-reveal="words"  → word-by-word rise (wrap text in <SplitWords>)
 *  data-reveal="stagger"→ children rise one after another
 *  data-parallax="0.15" → drifts against the scroll
 */
export function useReveal(ref, deps = []) {
  useLayoutEffect(() => {
    if (!ref.current || reducedMotion()) return
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(ref.current)
      q('[data-reveal=""], [data-reveal="up"]').forEach((el) => {
        gsap.from(el, { y: 40, autoAlpha: 0, duration: 1.2, ease: EASE, scrollTrigger: { trigger: el, start: 'top 88%' } })
      })
      q('[data-reveal="img"]').forEach((el) => {
        const inner = el.querySelector('img, video')
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 90%' } })
        tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' })
        if (inner) tl.fromTo(inner, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: EASE }, 0)
      })
      q('[data-reveal="words"]').forEach((el) => {
        gsap.from(el.querySelectorAll('.w > span'), {
          yPercent: 110, duration: 1.1, ease: EASE, stagger: 0.035,
          scrollTrigger: { trigger: el, start: 'top 88%' },
        })
      })
      q('[data-reveal="stagger"]').forEach((el) => {
        const kids = Array.from(el.children)
        gsap.set(kids, { y: 60, autoAlpha: 0 })
        ScrollTrigger.batch(kids, {
          start: 'top 92%', once: true,
          onEnter: (b) => gsap.to(b, { y: 0, autoAlpha: 1, duration: 1.1, ease: EASE, stagger: 0.09, overwrite: true }),
        })
      })
      q('[data-parallax]').forEach((el) => {
        const amt = parseFloat(el.dataset.parallax) || 0.15
        gsap.fromTo(el, { yPercent: -amt * 50 }, { yPercent: amt * 50, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    }, ref)
    // images that load late change layout; keep trigger positions honest
    const t = setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => { clearTimeout(t); ctx.revert() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
