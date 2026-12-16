import { useRef } from 'react'
import { NavLink, useParams } from 'react-router-dom'
import { filmCategories } from '../data/categories'
import { filmProjects, projectsIn } from '../data/projects'
import { site } from '../data/site'
import { video } from '../data/media'
import { useReveal } from '../lib/motion'
import { useMeta } from '../lib/ready'
import { SplitWords } from '../components/Media'
import { FilmCard } from '../components/Work'
import NotFound from './NotFound'

export default function Cinematography() {
  const { category } = useParams()
  const active = category ? filmCategories.find((c) => c.slug === category) : null
  useMeta(`${active ? `${active.title} — ` : ''}Cinematography — ${site.name}`, active?.description || 'Music videos, short and narrative films, fashion films, commercials, documentaries, event films and experimental work.')
  const ref = useRef(null)
  useReveal(ref, [category])
  if (category && !active) return <NotFound />
  const own = active && filmProjects.find((p) => p.category === active.slug)?.video
  const bg = own && !/youtu|vimeo/.test(own) ? own : video(site.heroVideo || 'hero.mp4')
  const cats = active ? [active] : filmCategories.filter((c) => projectsIn('film', c.slug).length)

  const chip = ({ isActive }) => `shrink-0 rounded-full border px-4 py-2.5 text-sm transition ${isActive ? 'border-gold bg-gold text-ink' : 'border-ivory/15 text-ivory/80 hover:border-gold hover:text-gold'}`

  return (
    <div ref={ref}>
      <header className="relative overflow-hidden pb-16 pt-[clamp(140px,20vh,220px)]">
        <video className="absolute inset-0 h-full w-full object-cover opacity-25" src={bg} autoPlay muted loop playsInline aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/70 to-ink" />
        <div className="wrap relative">
          <p className="eyebrow mb-6" data-reveal="up">Cinematography · {filmProjects.length} films</p>
          <h1 className="display text-[clamp(56px,11.5vw,200px)]" data-reveal="words"><SplitWords text={active ? active.title : 'Cinematography'} /></h1>
          <p className="lead mt-8 max-w-[52ch] text-ivory/85" data-reveal="up">
            {active ? active.description : 'Director of photography on music videos, shorts, features, documentaries and brand films. Hover a film to preview it, press play to watch it fullscreen.'}
          </p>
          <nav aria-label="Film categories" className="scroll-x -mx-[clamp(20px,4vw,56px)] mt-12 flex gap-2 px-[clamp(20px,4vw,56px)]" data-reveal="up">
            <NavLink to="/cinematography" end className={chip}>All films</NavLink>
            {filmCategories.map((c) => <NavLink key={c.slug} to={`/cinematography/${c.slug}`} className={chip}>{c.title}</NavLink>)}
          </nav>
        </div>
      </header>

      <div className="wrap space-y-[clamp(80px,11vw,160px)]">
        {cats.map((c) => {
          const i = filmCategories.indexOf(c)
          return (
            <section key={c.slug} aria-labelledby={`fc-${c.slug}`}>
              <div className="mb-8 grid gap-4 border-t hairline pt-6 md:grid-cols-12">
                <p className="eyebrow md:col-span-2" data-reveal="up"><span className="text-gold">{String(i + 1).padStart(2, '0')}</span></p>
                <h2 id={`fc-${c.slug}`} className="display text-[clamp(32px,3.6vw,56px)] md:col-span-5" data-reveal="up">{c.title}</h2>
                <p className="muted md:col-span-4 md:col-start-9" data-reveal="up">{c.description}</p>
              </div>
              <div className="space-y-16">
                {projectsIn('film', c.slug).map((p) => <FilmCard key={p.slug} p={p} layout="side" ratio="2.39 / 1" />)}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
