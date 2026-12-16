import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight, Play } from 'lucide-react'
import { about, site } from '../data/site'
import { filmProjects, photoProjects } from '../data/projects'
import { services } from '../data/services'
import { toMedia, video } from '../data/media'
import { gsap, ScrollTrigger, reducedMotion, useReveal } from '../lib/motion'
import { useMeta, useReady } from '../lib/ready'
import { Img } from '../components/Media'
import { FilmCard, Masonry, ProjectTile } from '../components/Work'
import { Pill, SectionHead } from '../components/ui'
import { useViewer } from '../components/Viewer'

const ease = [0.16, 1, 0.3, 1]

export default function Home() {
  useMeta(`${site.name} — ${site.role}`, `${site.name} — ${site.tagline}`)
  const root = useRef(null)
  useReveal(root)
  return (
    <div ref={root}>
      <Hero />
      <Statement />
      <FeaturedPhotography />
      <FeaturedFilms />
      <Vision />
      <Selected />
      <ServicesList />
    </div>
  )
}

/* ───────── Hero ───────── */
function Hero() {
  const ready = useReady()
  const { openVideo } = useViewer()
  const sec = useRef(null)
  const media = useRef(null)
  const poster = toMedia(site.heroPoster) || filmProjects[0]?.cover || { src: '' }
  const heroSrc = video(site.heroVideo || 'hero.mp4')

  useLayoutEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.to(media.current, { yPercent: 18, scale: 1.08, ease: 'none', scrollTrigger: { trigger: sec.current, start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.hero-copy', { yPercent: -30, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: sec.current, start: 'top top', end: 'bottom 30%', scrub: true } })
    }, sec)
    return () => ctx.revert()
  }, [])

  const line = (text, i, gold) => (
    <span className="block overflow-hidden pb-[0.06em]">
      <motion.span className={`block ${gold ? 'italic text-gold' : ''}`} initial={{ y: '105%' }} animate={ready ? { y: 0 } : {}} transition={{ duration: 1.4, delay: 0.1 + i * 0.12, ease }}>
        {text}
      </motion.span>
    </span>
  )

  return (
    <section ref={sec} className="relative h-[100svh] min-h-[640px] overflow-hidden" aria-label="Introduction">
      <div ref={media} className="absolute inset-0">
        <motion.div className="absolute inset-0" initial={{ scale: 1.25 }} animate={ready ? { scale: 1 } : {}} transition={{ duration: 2.6, ease }}>
          <video className="h-full w-full object-cover" src={heroSrc} poster={poster.src} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
        </motion.div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/20 to-ink" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-transparent" />

      <div className="hero-copy wrap relative flex h-full flex-col justify-end pb-[clamp(40px,8vh,96px)]">
        <motion.p className="eyebrow mb-6 flex items-center gap-3" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ duration: 1, delay: 0.5 }}>
          <span className="h-px w-10 bg-gold" /> {site.role} · {site.base}
        </motion.p>
        <h1 className="display text-[clamp(56px,10.5vw,184px)] leading-[0.9]">
          {line(site.headline[0], 0)}
          {line(site.headline[1], 1, true)}
        </h1>
        <div className="mt-10 grid items-end gap-8 md:grid-cols-12">
          <motion.p className="lead max-w-[46ch] text-ivory/85 md:col-span-5" initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1.2, delay: 0.55, ease }}>
            {site.role} — {site.tagline}
          </motion.p>
          <motion.div className="flex flex-wrap gap-3 md:col-span-7 md:justify-end" initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1.2, delay: 0.7, ease }}>
            <Pill to="/photography" solid>Explore Photography</Pill>
            <Pill to="/cinematography">Explore Cinematography</Pill>
          </motion.div>
        </div>
      </div>

      <motion.div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 1.2 }}>
        <span className="text-[12px] text-mute">Scroll</span>
        <span className="relative h-14 w-px overflow-hidden bg-ivory/15"><span className="absolute left-0 top-0 h-1/2 w-px animate-[scrollcue_2s_ease-in-out_infinite] bg-gold" /></span>
      </motion.div>
      <motion.button
        onClick={() => openVideo({ src: site.showreel ? video(site.showreel) : heroSrc, title: `Showreel — ${site.name}`, poster: poster.src })}
        className="group absolute right-[clamp(20px,4vw,56px)] top-28 hidden items-center gap-3 text-sm text-ivory/80 hover:text-gold md:flex"
        initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 1 }}
      >
        <span className="grid h-12 w-12 place-items-center rounded-full border border-ivory/30 transition group-hover:border-gold"><Play size={14} fill="currentColor" /></span>
        Play showreel
      </motion.button>
      <style>{`@keyframes scrollcue{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
    </section>
  )
}

/* ───────── Statement: words light up as you scroll ───────── */
function Statement() {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.fillw', { opacity: 0.16 }, { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 75%', end: 'bottom 55%', scrub: true } })
    }, ref)
    return () => ctx.revert()
  }, [])
  return (
    <section ref={ref} className="wrap py-[clamp(96px,16vw,220px)]" aria-label="Creative vision">
      <p className="eyebrow mb-8" data-reveal="up"><span className="text-gold">01</span> — Creative vision</p>
      <p className="display max-w-[22ch] text-[clamp(34px,5.4vw,84px)] leading-[1.05]">
        {site.intro.split(' ').map((w, i) => <span key={i} className="fillw">{w} </span>)}
      </p>
      <div className="mt-12 flex flex-wrap items-center gap-8" data-reveal="up">
        <Link to="/about" className="group inline-flex items-center gap-2 text-gold"><span className="link-underline">More about my approach</span><ArrowUpRight size={18} className="transition group-hover:rotate-45" /></Link>
      </div>
    </section>
  )
}

/* ───────── Featured photography: asymmetric editorial grid ───────── */
function FeaturedPhotography() {
  const feat = photoProjects.filter((p) => p.featured).slice(0, 4)
  const [a, b, c, d] = feat
  return (
    <section className="wrap" aria-labelledby="fp">
      <SectionHead index="02" kicker="Featured photography" title={<span id="fp">Still frames</span>} action={<Pill to="/photography">All photography</Pill>} />
      <div className="mt-14 grid gap-y-16 md:grid-cols-12 md:gap-x-8">
        {a && <ProjectTile p={a} big ratio="4 / 5" className="md:col-span-7" />}
        {b && <ProjectTile p={b} ratio="3 / 4" className="md:col-span-4 md:col-start-9 md:mt-48" />}
        {c && <ProjectTile p={c} ratio="4 / 5" className="md:col-span-4 md:col-start-2 md:-mt-24" />}
        {d && <ProjectTile p={d} big ratio="16 / 10" className="md:col-span-6 md:col-start-7" />}
      </div>
    </section>
  )
}

/* ───────── Featured cinematography: pinned horizontal reel on desktop ───────── */
function FeaturedFilms() {
  const films = filmProjects.filter((p) => p.featured)
  const sec = useRef(null)
  const track = useRef(null)
  const [horizontal, setHorizontal] = useState(false)

  useLayoutEffect(() => {
    if (reducedMotion()) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      setHorizontal(true)
      const dist = () => track.current.scrollWidth - window.innerWidth
      const tw = gsap.to(track.current, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: sec.current, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
      })
      const t = setTimeout(() => ScrollTrigger.refresh(), 600)
      return () => { clearTimeout(t); tw.scrollTrigger?.kill(); tw.kill(); setHorizontal(false) }
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={sec} className="mt-[clamp(96px,14vw,200px)] overflow-hidden bg-obsidian py-[clamp(64px,8vw,110px)]" aria-labelledby="ff">
      <div className="wrap">
        <SectionHead index="03" kicker="Featured cinematography" title={<span id="ff">Moving <em className="text-gold">pictures</em></span>} action={<Pill to="/cinematography">All films</Pill>} />
      </div>
      <div ref={track} className={`mt-12 ${horizontal ? 'flex w-max gap-10 pl-[clamp(20px,4vw,56px)] pr-[10vw]' : 'wrap grid gap-16 md:grid-cols-2'}`}>
        {films.map((p) => (
          <FilmCard key={p.slug} p={p} className={horizontal ? 'w-[min(58vw,820px)] shrink-0' : ''} />
        ))}
      </div>
    </section>
  )
}

/* ───────── Vision: two-column portrait + philosophy ───────── */
function Vision() {
  return (
    <section className="wrap mt-[clamp(96px,14vw,200px)] grid items-center gap-12 md:grid-cols-12" aria-labelledby="vision">
      <div className="md:col-span-5">
        <Img media={about.portrait} ratio="4 / 5" reveal parallax={0.15} sizes="(max-width: 768px) 100vw, 40vw" />
        <p className="muted mt-3 text-[13px]">{about.portrait?.caption}</p>
      </div>
      <div className="md:col-span-6 md:col-start-7">
        <p className="eyebrow mb-6" data-reveal="up"><span className="text-gold">04</span> — The approach</p>
        <h2 id="vision" className="display text-[clamp(40px,5vw,76px)]" data-reveal="up">Light is the first <em className="text-gold">character.</em></h2>
        <p className="lead mt-8 text-ivory/85" data-reveal="up">{site.vision}</p>
        <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 border-t hairline pt-8" data-reveal="stagger">
          {about.achievements.map((a) => (
            <div key={a.label}><dt className="display text-[clamp(40px,4.4vw,64px)] text-gold">{a.figure}</dt><dd className="muted mt-1 text-sm">{a.label}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/* ───────── Selected works: one masonry wall drawn from every project ───────── */
function Selected() {
  // one photo from each project in turn, so the wall mixes every discipline
  const pools = photoProjects.concat(filmProjects).map((p) => p.gallery.map((g) => ({ ...g, caption: g.caption ? `${p.title} — ${g.caption}` : p.title })))
  const items = []
  for (let r = 0; items.length < 12 && pools.some((x) => x[r]); r++) pools.forEach((x) => x[r] && items.length < 12 && items.push(x[r]))
  if (!items.length) return null
  return (
    <section className="wrap mt-[clamp(96px,14vw,200px)]" aria-labelledby="sel">
      <SectionHead index="05" kicker="Selected works" title={<span id="sel">From the archive</span>} />
      <div className="mt-12"><Masonry items={items} cols="columns-2 lg:columns-3" gap="gap-3 md:gap-6" /></div>
    </section>
  )
}

/* ───────── Services overview with a cursor-following preview ───────── */
function ServicesList() {
  const [hover, setHover] = useState(null)
  const prev = useRef(null)
  const move = (e) => {
    if (!prev.current || e.pointerType !== 'mouse') return
    gsap.to(prev.current, { x: e.clientX + 24, y: e.clientY - 120, duration: 0.6, ease: 'power3.out' })
  }
  return (
    <section className="wrap mt-[clamp(96px,14vw,200px)]" aria-labelledby="svc" onPointerMove={move}>
      <SectionHead index="06" kicker="Services" title={<span id="svc">What I make</span>} action={<Pill to="/services">Services & rates</Pill>} />
      <ul className="mt-6" onPointerLeave={() => setHover(null)}>
        {services.map((s, i) => (
          <li key={s.slug} className="border-b hairline" data-reveal="up">
            <Link to="/services" onPointerEnter={() => setHover(i)} className="group grid grid-cols-12 items-baseline gap-4 py-7 md:py-9">
              <span className="col-span-2 text-sm text-mute md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
              <span className="display col-span-10 text-[clamp(30px,4vw,60px)] transition-[color,transform] duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-3 group-hover:text-gold md:col-span-6">{s.title}</span>
              <span className="muted col-span-12 text-[15px] md:col-span-4 md:col-start-8">{s.text.split('.')[0]}.</span>
              <ArrowUpRight className="col-span-1 hidden justify-self-end text-mute transition group-hover:rotate-45 group-hover:text-gold md:block" size={22} />
            </Link>
          </li>
        ))}
      </ul>
      <div ref={prev} aria-hidden="true" className={`pointer-events-none fixed left-0 top-0 z-[60] hidden w-[260px] transition-opacity duration-500 lg:block ${hover !== null ? 'opacity-100' : 'opacity-0'}`}>
        {services.map((s, i) => (
          <div key={s.slug} className={`absolute inset-x-0 top-0 transition-[opacity,transform] duration-700 ${hover === i ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
            <Img media={s.image} ratio="4 / 5" sizes="260px" />
          </div>
        ))}
      </div>
    </section>
  )
}
