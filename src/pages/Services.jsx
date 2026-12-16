import { useRef } from 'react'
import { services } from '../data/services'
import { site } from '../data/site'
import { useReveal } from '../lib/motion'
import { useMeta } from '../lib/ready'
import { Img, SplitWords } from '../components/Media'
import { Pill } from '../components/ui'

export default function Services() {
  useMeta(`Services — ${site.name}`, 'Portrait, event and wedding photography, cinematography, music video, short film and commercial production, and creative direction.')
  const ref = useRef(null)
  useReveal(ref)
  return (
    <div ref={ref}>
      <header className="wrap pb-10 pt-[clamp(130px,18vh,200px)]">
        <p className="eyebrow mb-6" data-reveal="up">Services · {site.availability}</p>
        <h1 className="display text-[clamp(64px,12vw,200px)]" data-reveal="words"><SplitWords text="Services" /></h1>
        <div className="mt-10 grid gap-8 md:grid-cols-12">
          <p className="lead text-ivory/85 md:col-span-6" data-reveal="up">Stills, motion or both — every commission starts with a conversation and ends with work you can live with for years. Rates below are starting points; each proposal is shaped to the project.</p>
          <div className="md:col-span-4 md:col-start-9 md:self-end md:justify-self-end" data-reveal="up"><Pill to="/contact" solid>Send a collaboration inquiry</Pill></div>
        </div>
      </header>

      <div className="wrap mt-12">
        {services.map((s, i) => (
          <section key={s.slug} className="group grid gap-8 border-t hairline py-12 md:grid-cols-12 md:py-16" aria-labelledby={`s-${s.slug}`}>
            <span className="text-sm text-mute md:col-span-1" data-reveal="up">{String(i + 1).padStart(2, '0')}</span>
            <div className="md:col-span-5">
              <h2 id={`s-${s.slug}`} className="display text-[clamp(38px,4.4vw,72px)] transition-colors duration-500 group-hover:text-gold" data-reveal="up">{s.title}</h2>
              <p className="mt-3 text-sm text-gold" data-reveal="up">{s.from}</p>
            </div>
            <div className="md:col-span-3" data-reveal="up">
              <p className="text-ivory/85">{s.text}</p>
              <ul className="mt-5 space-y-2 text-sm text-mute">
                {s.includes.map((x) => <li key={x} className="flex gap-3"><span className="mt-[9px] h-px w-3 shrink-0 bg-gold" />{x}</li>)}
              </ul>
            </div>
            <div className="md:col-span-3">
              <Img media={s.image} ratio="4 / 3" reveal sizes="(max-width: 768px) 100vw, 25vw" imgClass="grayscale-[60%] transition duration-1000 group-hover:grayscale-0" />
            </div>
          </section>
        ))}
      </div>

      <section className="wrap mt-16 grid items-end gap-8 border-t hairline pt-16 md:grid-cols-12" aria-label="Collaboration inquiry">
        <h2 className="display text-[clamp(40px,5.6vw,92px)] md:col-span-8" data-reveal="up">Not sure which fits? <em className="text-gold">Tell me the story</em> and I’ll suggest the shape.</h2>
        <div className="md:col-span-4 md:justify-self-end" data-reveal="up"><Pill to="/contact" solid>Start a collaboration</Pill></div>
      </section>
    </div>
  )
}
