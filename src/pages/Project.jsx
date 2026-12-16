import { useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Play } from 'lucide-react'
import { categoryTitle, getProject, projects, relatedTo } from '../data/projects'
import { site } from '../data/site'
import { toMedia } from '../data/media'
import { useReveal } from '../lib/motion'
import { useMeta } from '../lib/ready'
import { Img, SplitWords } from '../components/Media'
import { Masonry, ProjectTile } from '../components/Work'
import { useViewer } from '../components/Viewer'
import NotFound from './NotFound'

export default function Project() {
  const { slug } = useParams()
  const p = getProject(slug)
  return p ? <CaseStudy p={p} key={p.slug} /> : <NotFound />
}

function CaseStudy({ p }) {
  useMeta(`${p.title} — ${categoryTitle(p)} — ${site.name}`, p.summary)
  const ref = useRef(null)
  useReveal(ref, [p.slug])
  const { openVideo, openPhotos } = useViewer()
  const film = p.type === 'film'
  const cover = toMedia(p.cover)
  const backTo = film ? `/cinematography/${p.category}` : `/photography/${p.category}`
  const list = projects.filter((q) => q.type === p.type)
  const next = list[(list.indexOf(p) + 1) % list.length]
  const related = relatedTo(p, 3)
  const gallery = p.gallery.map((g) => ({ ...toMedia(g), caption: g.caption || p.title }))
  const lead = gallery.find((g) => g.src !== cover.src)
  const rest = gallery.filter((g) => g !== lead)

  const meta = [
    ['Category', categoryTitle(p)], ['Year', p.year], ['Location', p.location], ['Client', p.client],
    ['Role', p.role], ...(p.duration ? [['Runtime', p.duration]] : []),
  ]

  return (
    <article ref={ref}>
      {/* Title block */}
      <header className="wrap pt-[clamp(130px,18vh,200px)]">
        <Link to={backTo} className="mb-10 inline-flex items-center gap-2 text-sm text-ivory/70 hover:text-gold"><ArrowLeft size={16} /> {film ? 'Cinematography' : 'Photography'} / {categoryTitle(p)}</Link>
        <h1 className="display text-[clamp(56px,10vw,170px)]" data-reveal="words"><SplitWords text={p.title} /></h1>
        <p className="lead mt-8 max-w-[44ch] text-ivory/85" data-reveal="up">{p.summary}</p>
      </header>

      {/* Cover */}
      <div className="mt-14 px-[clamp(8px,1.5vw,20px)]">
        <div className="group relative">
          <Img media={cover} ratio={film ? '2.39 / 1' : '16 / 9'} eager reveal parallax={0.18} sizes="100vw" />
          {film && p.video && (
            <button onClick={() => openVideo({ src: p.video, title: p.title, poster: cover.src })} aria-label={`Play ${p.title}`}
              className="absolute inset-0 grid place-items-center">
              <span className="grid h-24 w-24 place-items-center rounded-full border border-ivory/50 bg-ink/30 backdrop-blur transition duration-500 group-hover:scale-110 group-hover:border-gold group-hover:bg-gold group-hover:text-ink md:h-32 md:w-32">
                <Play size={28} fill="currentColor" />
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Meta strip */}
      <dl className="wrap mt-10 grid grid-cols-2 gap-6 border-b hairline pb-10 sm:grid-cols-3 lg:grid-cols-6" data-reveal="stagger">
        {meta.map(([k, v]) => <div key={k}><dt className="muted text-[13px]">{k}</dt><dd className="mt-1 text-[15px]">{v}</dd></div>)}
      </dl>

      {/* Overview */}
      <section className="wrap mt-[clamp(72px,10vw,140px)] grid gap-8 md:grid-cols-12" aria-labelledby="ov">
        <h2 id="ov" className="eyebrow md:col-span-3" data-reveal="up"><span className="text-gold">01</span> — Overview</h2>
        <p className="display text-[clamp(28px,3.4vw,52px)] leading-[1.15] md:col-span-9" data-reveal="up">{p.overview}</p>
      </section>

      {/* Lead image, full width */}
      {lead && (
        <button className="mt-[clamp(72px,10vw,140px)] block w-full px-[clamp(8px,1.5vw,20px)]" onClick={() => openPhotos(gallery, gallery.indexOf(lead))} aria-label={`Open photo: ${lead.caption}`}>
          <Img media={lead} ratio="21 / 9" reveal parallax={0.16} sizes="100vw" />
        </button>
      )}

      {/* Concept + story */}
      <section className="wrap mt-[clamp(72px,10vw,140px)] grid gap-14 md:grid-cols-12" aria-label="Concept and story">
        <div className="md:col-span-5">
          <h2 className="eyebrow mb-6" data-reveal="up"><span className="text-gold">02</span> — Creative concept</h2>
          <p className="lead text-ivory/90" data-reveal="up">{p.concept}</p>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <h2 className="eyebrow mb-6" data-reveal="up"><span className="text-gold">03</span> — The story behind it</h2>
          <p className="text-[17px] leading-[1.75] text-ivory/80" data-reveal="up">{p.story}</p>
        </div>
      </section>

      {/* Role + production */}
      <section className="wrap mt-[clamp(72px,10vw,140px)] grid gap-14 border-t hairline pt-14 md:grid-cols-12" aria-label="Role and production details">
        <div className="md:col-span-4">
          <h2 className="eyebrow mb-6"><span className="text-gold">04</span> — My role</h2>
          <p className="display text-3xl" data-reveal="up">{p.role}</p>
          <ul className="mt-6 space-y-3" data-reveal="stagger">
            {p.responsibilities.map((r) => <li key={r} className="flex gap-3 text-ivory/85"><span className="mt-[11px] h-px w-4 shrink-0 bg-gold" />{r}</li>)}
          </ul>
        </div>
        <div className="md:col-span-4 md:col-start-6">
          <h2 className="eyebrow mb-6"><span className="text-gold">05</span> — Production</h2>
          <dl className="divide-y divide-[var(--color-line)]" data-reveal="stagger">
            {p.production.map((d) => <div key={d.label} className="grid grid-cols-5 gap-4 py-3"><dt className="muted col-span-2 text-sm">{d.label}</dt><dd className="col-span-3 text-[15px]">{d.value}</dd></div>)}
          </dl>
        </div>
        {p.credits?.length > 0 && (
          <div className="md:col-span-3 md:col-start-10">
            <h2 className="eyebrow mb-6"><span className="text-gold">06</span> — Credits</h2>
            <dl className="space-y-4" data-reveal="stagger">
              {p.credits.map((c) => <div key={c.role + c.name}><dt className="muted text-[13px]">{c.role}</dt><dd className="mt-0.5">{c.name}</dd></div>)}
            </dl>
          </div>
        )}
      </section>

      {/* Gallery */}
      {rest.length > 0 && (
        <section className="wrap mt-[clamp(72px,10vw,140px)]" aria-labelledby="gal">
          <div className="mb-8 flex items-baseline justify-between border-b hairline pb-4">
            <h2 id="gal" className="eyebrow">{film ? 'Frames from the film' : 'Full gallery'}</h2>
            <span className="muted text-sm">{gallery.length} {film ? 'stills' : 'photographs'}</span>
          </div>
          <Masonry items={rest} cols={rest.length > 3 ? 'columns-1 sm:columns-2 lg:columns-3' : 'columns-1 sm:columns-2'} />
        </section>
      )}

      {/* Next project */}
      <Link to={`/work/${next.slug}`} className="group relative mt-[clamp(96px,12vw,180px)] block overflow-hidden" aria-label={`Next project: ${next.title}`}>
        <div className="relative h-[70svh] min-h-[440px]">
          <Img media={next.cover} fill parallax={0.2} sizes="100vw" imgClass="transition-transform duration-[2s] ease-[var(--ease-out-expo)] group-hover:scale-105" />
          <div className="absolute inset-0 bg-ink/60 transition-colors duration-700 group-hover:bg-ink/40" />
          <div className="wrap relative flex h-full flex-col justify-center">
            <p className="eyebrow mb-4">Next project · {categoryTitle(next)}</p>
            <p className="display text-[clamp(52px,10vw,170px)] transition-colors duration-500 group-hover:text-gold">{next.title}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-ivory/80">View case study <ArrowUpRight size={18} className="transition group-hover:rotate-45" /></span>
          </div>
        </div>
      </Link>

      {/* Related */}
      <section className="wrap mt-[clamp(72px,10vw,140px)]" aria-labelledby="rel">
        <h2 id="rel" className="eyebrow mb-8 border-b hairline pb-4">Related projects</h2>
        <div className="grid gap-12 md:grid-cols-3">
          {related.map((r) => <ProjectTile key={r.slug} p={r} ratio="4 / 5" parallax={0.08} />)}
        </div>
      </section>
    </article>
  )
}
