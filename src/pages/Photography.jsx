import { useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { photoCategories } from '../data/categories'
import { projectsIn } from '../data/projects'
import { site } from '../data/site'
import { useReveal } from '../lib/motion'
import { useMeta } from '../lib/ready'
import { Img, SplitWords } from '../components/Media'
import { Masonry } from '../components/Work'
import { Pill } from '../components/ui'
import { useLenis } from '../components/SmoothScroll'
import NotFound from './NotFound'

export default function Photography() {
  const { category } = useParams()
  if (category) {
    const cat = photoCategories.find((c) => c.slug === category)
    return cat ? <Category cat={cat} key={cat.slug} /> : <NotFound />
  }
  return <Index />
}

/** Category index — nine chapters, each a large cover with its own reveal. */
function Index() {
  useMeta(`Photography — ${site.name}`, 'Portrait, street, wedding, event, fashion, travel, conceptual, lifestyle and product photography.')
  const ref = useRef(null)
  const lenis = useLenis()
  useReveal(ref)
  const jump = (id) => { const el = document.getElementById(id); if (!el) return; lenis ? lenis.scrollTo(el, { offset: -100, duration: 1.6 }) : el.scrollIntoView() }
  return (
    <div ref={ref}>
      <header className="wrap pb-16 pt-[clamp(140px,20vh,220px)]">
        <p className="eyebrow mb-6" data-reveal="up">Photography · {photoCategories.length} disciplines</p>
        <h1 className="display text-[clamp(64px,13vw,220px)]" data-reveal="words"><SplitWords text="Photography" /></h1>
        <div className="mt-10 grid gap-8 md:grid-cols-12">
          <p className="lead text-ivory/85 md:col-span-6" data-reveal="up">Portraits, weddings, editorials and quiet landscapes — each made with the same patience and the same respect for light. Choose a discipline to step into its gallery.</p>
        </div>
        <nav aria-label="Photography categories" className="scroll-x -mx-[clamp(20px,4vw,56px)] mt-12 flex gap-2 px-[clamp(20px,4vw,56px)]" data-reveal="up">
          {photoCategories.map((c) => (
            <a key={c.slug} href={`#cat-${c.slug}`} onClick={(e) => { e.preventDefault(); jump(`cat-${c.slug}`) }}
              className="shrink-0 rounded-full border border-ivory/15 px-4 py-2.5 text-sm text-ivory/80 transition hover:border-gold hover:text-gold">{c.title}</a>
          ))}
        </nav>
      </header>

      <div className="wrap space-y-[clamp(80px,12vw,180px)]">
        {photoCategories.map((c, i) => {
          const count = projectsIn('photo', c.slug).reduce((n, p) => n + p.gallery.length, 0)
          const flip = i % 2 === 1
          return (
            <section key={c.slug} id={`cat-${c.slug}`} className="grid scroll-mt-28 items-end gap-8 md:grid-cols-12 md:gap-10" aria-labelledby={`h-${c.slug}`}>
              <Link to={`/photography/${c.slug}`} className={`group relative block md:col-span-7 ${flip ? 'md:order-2 md:col-start-6' : ''}`}>
                <Img media={c.cover} ratio={i % 3 === 0 ? '4 / 5' : '5 / 4'} reveal parallax={0.14} imgClass="transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]" sizes="(max-width: 768px) 100vw, 60vw" />
                <span className="absolute bottom-5 left-5 flex items-center gap-2 rounded-full bg-ink/50 px-4 py-2 text-sm backdrop-blur transition group-hover:bg-gold group-hover:text-ink">
                  View gallery <ArrowUpRight size={16} />
                </span>
              </Link>
              <div className={`md:col-span-4 ${flip ? 'md:order-1 md:col-start-1' : 'md:col-start-9'}`}>
                <p className="eyebrow mb-4" data-reveal="up"><span className="text-gold">{String(i + 1).padStart(2, '0')}</span> — {count} photographs</p>
                <h2 id={`h-${c.slug}`} className="display text-[clamp(44px,5.6vw,92px)]" data-reveal="up">
                  <Link to={`/photography/${c.slug}`} className="transition-colors hover:text-gold">{c.title}</Link>
                </h2>
                <p className="muted mt-5 max-w-[40ch] text-[17px]" data-reveal="up">{c.description}</p>
                <Link to={`/photography/${c.slug}`} className="mt-7 inline-flex items-center gap-2 text-gold" data-reveal="up"><span className="link-underline">Enter {c.title.toLowerCase()}</span><ArrowUpRight size={16} /></Link>
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

/** A single discipline: cinematic cover, then a masonry gallery and its projects. */
function Category({ cat }) {
  useMeta(`${cat.title} Photography — ${site.name}`, cat.description)
  const ref = useRef(null)
  useReveal(ref, [cat.slug])
  const list = projectsIn('photo', cat.slug)
  const photos = list.flatMap((p) => p.gallery.map((g) => ({ ...g, caption: g.caption ? `${g.caption} · ${p.title}` : p.title })))
  const idx = photoCategories.findIndex((c) => c.slug === cat.slug)
  const next = photoCategories[(idx + 1) % photoCategories.length]

  return (
    <div ref={ref}>
      <header className="relative flex h-[82svh] min-h-[560px] items-end overflow-hidden">
        <Img media={cat.cover} fill eager parallax={0.2} sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/40" />
        <div className="wrap relative pb-14">
          <Link to="/photography" className="mb-8 inline-flex items-center gap-2 text-sm text-ivory/80 hover:text-gold"><ArrowLeft size={16} /> All photography</Link>
          <p className="eyebrow mb-4"><span className="text-gold">{String(idx + 1).padStart(2, '0')}</span> — {photos.length} photographs</p>
          <h1 className="display text-[clamp(60px,11vw,180px)]" data-reveal="words"><SplitWords text={cat.title} /></h1>
          <p className="lead mt-6 max-w-[48ch] text-ivory/85">{cat.description}</p>
        </div>
      </header>

      <section className="wrap mt-16" aria-label={`${cat.title} gallery`}>
        <Masonry items={photos} />
      </section>

      <section className="wrap mt-24" aria-labelledby="proj">
        <h2 id="proj" className="eyebrow mb-6 border-b hairline pb-4">Projects in {cat.title.toLowerCase()}</h2>
        <ul>
          {list.map((p) => (
            <li key={p.slug} className="border-b hairline" data-reveal="up">
              <Link to={`/work/${p.slug}`} className="group grid items-center gap-6 py-8 md:grid-cols-12">
                <div className="md:col-span-3"><Img media={p.cover} ratio="4 / 3" sizes="25vw" imgClass="transition-transform duration-[1.2s] group-hover:scale-105" /></div>
                <div className="md:col-span-6">
                  <h3 className="display text-[clamp(32px,3.6vw,56px)] transition-colors group-hover:text-gold">{p.title}</h3>
                  <p className="muted mt-2 max-w-[56ch]">{p.summary}</p>
                </div>
                <div className="muted text-sm md:col-span-2 md:col-start-11 md:text-right">{p.location}<br />{p.year}</div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <nav className="wrap mt-24 flex flex-wrap items-end justify-between gap-6" aria-label="Next category">
        <div>
          <p className="eyebrow mb-3">Next discipline</p>
          <Link to={`/photography/${next.slug}`} className="display text-[clamp(44px,7vw,110px)] transition-colors hover:text-gold">{next.title}</Link>
        </div>
        <Pill to="/photography">All categories</Pill>
      </nav>
    </div>
  )
}
