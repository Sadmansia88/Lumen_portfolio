import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp } from 'lucide-react'
import { sampleNote, site } from '../data/site'
import { useReveal } from '../lib/motion'
import { NAV } from './Nav'
import { useLenis } from './SmoothScroll'
import { Pill, SocialIcon } from './ui'

export default function Footer() {
  const ref = useRef(null)
  const lenis = useLenis()
  useReveal(ref)
  const top = () => (lenis ? lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: 'smooth' }))
  return (
    <footer ref={ref} className="relative mt-32 border-t hairline bg-obsidian">
      <div className="wrap pb-10 pt-24">
        <p className="eyebrow mb-6" data-reveal="up">{site.availability}</p>
        <h2 className="display max-w-[14ch] text-[clamp(52px,9vw,150px)]" data-reveal="up">
          Have a story worth <em className="text-gold">telling?</em>
        </h2>
        <div className="mt-12 flex flex-wrap items-center gap-6" data-reveal="up">
          <Pill to="/contact" solid>Start a collaboration</Pill>
          <a href={`mailto:${site.email}`} className="link-underline text-lg text-ivory/90">{site.email}</a>
        </div>

        <div className="mt-24 grid gap-10 border-t hairline pt-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="display text-3xl">{site.name}</p>
            <p className="muted mt-2 text-sm">{site.role}<br />{site.base}</p>
          </div>
          <nav aria-label="Footer">
            <p className="eyebrow mb-4">Pages</p>
            <ul className="space-y-2">
              {[{ to: '/', label: 'Home' }, ...NAV].map((n) => <li key={n.to}><Link to={n.to} className="link-underline text-ivory/85 hover:text-ivory">{n.label}</Link></li>)}
            </ul>
          </nav>
          <div>
            <p className="eyebrow mb-4">Follow</p>
            <ul className="space-y-2">
              {site.socials.map((s) => (
                <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 text-ivory/85 hover:text-gold"><SocialIcon name={s.icon} size={16} />{s.label}</a></li>
              ))}
              <li><a href={`mailto:${site.email}`} className="inline-flex items-center gap-3 text-ivory/85 hover:text-gold"><SocialIcon name="email" size={16} />Email</a></li>
            </ul>
          </div>
          <div className="flex flex-col items-start justify-between gap-6 lg:items-end">
            <button onClick={top} className="group inline-flex items-center gap-3 text-sm text-mute hover:text-gold">
              Back to top <span className="grid h-10 w-10 place-items-center rounded-full border border-ivory/20 transition group-hover:-translate-y-1 group-hover:border-gold"><ArrowUp size={16} /></span>
            </button>
            <p className="muted text-sm lg:text-right">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          </div>
        </div>
        <p className="mt-10 text-[13px] text-mute/70">{sampleNote}</p>
      </div>
    </footer>
  )
}
