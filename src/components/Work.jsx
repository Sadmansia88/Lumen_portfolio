import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Play } from 'lucide-react'
import { categoryTitle } from '../data/projects'
import { toMedia } from '../data/media'
import { Img } from './Media'
import { useViewer } from './Viewer'

/**
 * Editorial masonry: CSS columns keep every photo at its true ratio.
 * Each tile reveals its caption on hover and opens the lightbox.
 */
export function Masonry({ items, cols = 'columns-1 sm:columns-2 lg:columns-3', gap = 'gap-4 md:gap-6' }) {
  const { openPhotos } = useViewer()
  const list = items.map(toMedia)
  return (
    <div className={`${cols} ${gap}`} data-reveal="stagger">
      {list.map((m, i) => (
        <button
          key={m.src + i} onClick={() => openPhotos(list, i)}
          className="group relative mb-4 block w-full break-inside-avoid overflow-hidden text-left md:mb-6"
          aria-label={`Open photo${m.caption ? `: ${m.caption}` : ''}`}
        >
          <Img media={m} imgClass="transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-focus-visible:opacity-100" />
          {m.caption && (
            <span className="pointer-events-none absolute inset-x-4 bottom-4 translate-y-3 text-sm text-ivory opacity-0 transition-all duration-700 ease-[var(--ease-out-expo)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
              {m.caption}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

/** Photo project tile used in editorial grids. */
export function ProjectTile({ p, ratio, className = '', big = false, parallax = 0.12 }) {
  return (
    <Link to={`/work/${p.slug}`} className={`group block ${className}`}>
      <div className="relative overflow-hidden">
        <Img media={p.cover} ratio={ratio} reveal parallax={parallax} imgClass="transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]" sizes={big ? '(max-width: 768px) 100vw, 60vw' : '(max-width: 768px) 100vw, 40vw'} />
        <span className="absolute right-4 top-4 grid h-12 w-12 scale-50 place-items-center rounded-full bg-gold text-ink opacity-0 transition-all duration-700 ease-[var(--ease-out-expo)] group-hover:scale-100 group-hover:opacity-100">
          <ArrowUpRight size={20} />
        </span>
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4" data-reveal="up">
        <h3 className={`display ${big ? 'text-[clamp(30px,3.4vw,52px)]' : 'text-[clamp(26px,2.4vw,36px)]'} transition-colors group-hover:text-gold`}>{p.title}</h3>
        <span className="muted shrink-0 text-sm">{categoryTitle(p)} · {p.year}</span>
      </div>
      {big && <p className="muted mt-2 max-w-[52ch]" data-reveal="up">{p.summary}</p>}
    </Link>
  )
}

/**
 * Film card: poster that starts its muted preview loop on hover/focus,
 * a play button for the fullscreen player and a link to the case study.
 */
export function FilmCard({ p, ratio = '16 / 9', layout = 'stack', className = '' }) {
  const { openVideo } = useViewer()
  const vid = useRef(null)
  const [playing, setPlaying] = useState(false)
  const start = () => { const v = vid.current; if (!v) return; v.play().then(() => setPlaying(true)).catch(() => {}) }
  const stop = () => { const v = vid.current; if (!v) return; v.pause(); setPlaying(false) }
  const play = () => openVideo({ src: p.video, title: p.title, poster: toMedia(p.cover).src })
  const side = layout === 'side'

  return (
    <article className={`group ${side ? 'grid gap-6 md:grid-cols-12 md:gap-10' : ''} ${className}`}>
      <div className={`relative overflow-hidden ${side ? 'md:col-span-8' : ''}`} onPointerEnter={start} onPointerLeave={stop}>
        <Img media={p.cover} ratio={ratio} reveal imgClass="transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]" sizes="(max-width: 768px) 100vw, 66vw" />
        {p.video && !/youtu|vimeo/.test(p.video) && (
          <video ref={vid} src={p.video} muted loop playsInline preload="none" aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${playing ? 'opacity-100' : 'opacity-0'}`} />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/0 to-ink/10" />
        {/* letterbox bars slide in on hover — a small cinema cue */}
        <span className="pointer-events-none absolute inset-x-0 top-0 h-[7%] origin-top scale-y-0 bg-black transition-transform duration-700 ease-[var(--ease-cine)] group-hover:scale-y-100" />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[7%] origin-bottom scale-y-0 bg-black transition-transform duration-700 ease-[var(--ease-cine)] group-hover:scale-y-100" />
        {p.video && (
          <button onClick={play} onFocus={start} onBlur={stop} aria-label={`Play ${p.title}`}
            className="absolute inset-0 grid place-items-center">
            <span className="flex items-center gap-3 rounded-full border border-ivory/40 bg-ink/30 px-5 py-3 text-sm backdrop-blur-sm transition-all duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
              <Play size={16} fill="currentColor" /> Play film{p.duration ? ` · ${p.duration}` : ''}
            </span>
          </button>
        )}
        <span className="absolute left-4 top-4 text-[13px] text-ivory/80 transition-opacity group-hover:opacity-0">{categoryTitle(p)}</span>
      </div>
      <div className={`${side ? 'flex flex-col justify-end md:col-span-4' : 'mt-5'}`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="display text-[clamp(28px,2.8vw,44px)]">
            <Link to={`/work/${p.slug}`} className="transition-colors hover:text-gold">{p.title}</Link>
          </h3>
          <span className="muted text-sm">{p.year}</span>
        </div>
        <p className="muted mt-3 max-w-[52ch]">{p.summary}</p>
        <dl className="mt-5 grid grid-cols-2 gap-4 border-t hairline pt-4 text-sm">
          <div><dt className="muted text-[13px]">Role</dt><dd className="mt-1">{p.role}</dd></div>
          {p.equipment && <div><dt className="muted text-[13px]">Kit</dt><dd className="mt-1">{p.equipment}</dd></div>}
        </dl>
        <Link to={`/work/${p.slug}`} className="mt-5 inline-flex items-center gap-2 self-start text-sm text-gold">
          <span className="link-underline">View case study</span> <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  )
}
