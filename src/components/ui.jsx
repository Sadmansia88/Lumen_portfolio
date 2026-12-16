import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Mail } from 'lucide-react'
import { reducedMotion } from '../lib/motion'

/** Button that leans toward the cursor. Renders a router Link, <a> or <button>. */
export function Magnetic({ to, href, onClick, children, className = '', strength = 0.35, type, ...rest }) {
  const ref = useRef(null)
  const move = (e) => {
    if (reducedMotion() || e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left - r.width / 2) * strength
    const y = (e.clientY - r.top - r.height / 2) * strength
    ref.current.style.transform = `translate(${x}px, ${y}px)`
  }
  const leave = () => { if (ref.current) ref.current.style.transform = '' }
  const props = { ref, onPointerMove: move, onPointerLeave: leave, className: `inline-flex transition-transform duration-500 ease-[var(--ease-out-expo)] ${className}`, ...rest }
  if (to) return <Link to={to} {...props}>{children}</Link>
  if (href) return <a href={href} target="_blank" rel="noreferrer" {...props}>{children}</a>
  return <button type={type || 'button'} onClick={onClick} {...props}>{children}</button>
}

/** Pill CTA — gold outline that fills on hover. */
export function Pill({ children, solid = false, className = '', ...p }) {
  return (
    <Magnetic {...p} className={`group relative items-center gap-3 overflow-hidden rounded-full border px-7 py-4 text-[15px] ${solid ? 'border-gold bg-gold text-ink' : 'border-ivory/30 text-ivory hover:border-gold'} ${className}`}>
      <span className={`absolute inset-0 origin-bottom scale-y-0 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-y-100 ${solid ? 'bg-ivory' : 'bg-gold'}`} />
      <span className="relative z-10 transition-colors duration-500 group-hover:text-ink">{children}</span>
      <ArrowUpRight size={18} className="relative z-10 transition-[transform,color] duration-500 group-hover:rotate-45 group-hover:text-ink" />
    </Magnetic>
  )
}

export function SectionHead({ index, title, kicker, action, className = '' }) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-6 border-b hairline pb-6 ${className}`}>
      <div>
        {kicker && <p className="eyebrow mb-3" data-reveal="up"><span className="text-gold">{index}</span>{index && ' — '}{kicker}</p>}
        <h2 className="display text-[clamp(40px,6vw,88px)]" data-reveal="up">{title}</h2>
      </div>
      {action}
    </div>
  )
}

const paths = {
  instagram: 'M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1.1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 4.7a5.1 5.1 0 1 0 0 10.2 5.1 5.1 0 0 0 0-10.2zm0 8.4a3.3 3.3 0 1 1 0-6.6 3.3 3.3 0 0 1 0 6.6zm5.3-9.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z',
  facebook: 'M13.5 21.9v-7.4H16l.4-2.9h-2.9V9.8c0-.8.2-1.4 1.4-1.4h1.5V5.8c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H8v2.9h2.5v7.4',
  youtube: 'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z',
  vimeo: 'M21.9 7.6c-.1 2-1.5 4.6-4.1 8-2.7 3.5-5 5.2-6.9 5.2-1.2 0-2.1-1.1-2.9-3.2L6.5 12c-.6-2.1-1.2-3.2-1.9-3.2-.1 0-.6.3-1.5.9l-.9-1.2 2.8-2.5C6.3 5 7.2 4.5 7.8 4.4c1.5-.1 2.4.9 2.8 3.1.4 2.4.6 3.8.8 4.4.4 1.9.9 2.9 1.4 2.9.4 0 1-.6 1.9-1.9.8-1.3 1.3-2.3 1.3-3 .1-1.1-.3-1.7-1.3-1.7-.5 0-.9.1-1.4.3.9-3 2.7-4.5 5.3-4.4 1.9.1 2.8 1.3 2.7 3.6z',
}
export function SocialIcon({ name, size = 20 }) {
  if (name === 'email') return <Mail size={size} strokeWidth={1.5} />
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d={paths[name]} /></svg>
}
