import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { site } from '../data/site'
import { useLenis } from './SmoothScroll'
import { Magnetic, SocialIcon } from './ui'

export const NAV = [
  { to: '/photography', label: 'Photography' },
  { to: '/cinematography', label: 'Cinematography' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact' },
]

export function Logo({ className = '' }) {
  return (
    <Link to="/" className={`group flex items-center gap-3 ${className}`} aria-label={`${site.name} — home`}>
      <span className="relative grid h-8 w-8 place-items-center rounded-full border border-gold/70 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:rotate-90">
        <span className="h-2 w-2 rounded-full bg-ivory transition-transform duration-700 group-hover:scale-150" />
      </span>
      <span className="display text-[26px] leading-none">{site.name}</span>
    </Link>
  )
}

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)
  const { pathname } = useLocation()
  const lenis = useLenis()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => { open ? lenis?.stop() : lenis?.start() }, [open, lenis])

  useEffect(() => {
    let last = window.scrollY
    const on = () => {
      const y = window.scrollY
      setSolid(y > 40)
      setHidden(y > 300 && y > last + 2)
      if (y < last - 2) setHidden(false)
      last = y
    }
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">Skip to content</a>
      <header
        className={`fixed inset-x-0 top-0 z-[80] transition-[transform,background-color] duration-700 ease-[var(--ease-out-expo)] ${hidden && !open ? '-translate-y-full' : ''} ${solid && !open ? 'bg-ink/80 backdrop-blur-md' : ''}`}
      >
        <div className="wrap flex h-[76px] items-center justify-between">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
            {NAV.slice(0, 4).map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => `link-underline relative py-1 text-[15px] transition-colors ${isActive ? 'text-gold' : 'text-ivory/80 hover:text-ivory'}`}>
                {n.label}
              </NavLink>
            ))}
            <Magnetic to="/contact" className="items-center rounded-full border border-gold/60 px-5 py-2.5 text-[14px] text-gold transition-colors hover:bg-gold hover:text-ink">
              Start a project
            </Magnetic>
          </nav>
          <button
            className="relative z-[90] flex h-12 items-center gap-3 lg:hidden" onClick={() => setOpen((o) => !o)}
            aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <span className="text-sm">{open ? 'Close' : 'Menu'}</span>
            <span className="relative block h-3 w-7">
              <span className={`absolute left-0 h-px w-full bg-ivory transition-transform duration-500 ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 h-px w-full bg-ivory transition-transform duration-500 ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
            </span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu" className="fixed inset-0 z-[75] flex flex-col bg-obsidian pt-[96px]"
            initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label="Mobile" className="wrap flex flex-1 flex-col justify-center gap-1">
              {[{ to: '/', label: 'Home' }, ...NAV].map((n, i) => (
                <div key={n.to} className="overflow-hidden">
                  <motion.div initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%' }} transition={{ duration: 0.8, delay: 0.15 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}>
                    <NavLink to={n.to} end className={({ isActive }) => `display block py-1 text-[clamp(44px,11vw,80px)] ${isActive ? 'text-gold' : 'text-ivory'}`}>
                      {n.label}
                    </NavLink>
                  </motion.div>
                </div>
              ))}
            </nav>
            <motion.div className="wrap flex flex-wrap items-center justify-between gap-4 border-t hairline py-6" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.6 } }} exit={{ opacity: 0 }}>
              <a href={`mailto:${site.email}`} className="text-sm text-mute">{site.email}</a>
              <div className="flex gap-5 text-mute">
                {site.socials.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} className="hover:text-gold"><SocialIcon name={s.icon} /></a>)}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
