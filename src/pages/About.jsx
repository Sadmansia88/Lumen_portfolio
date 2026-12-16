import { useRef } from 'react'
import { about, site } from '../data/site'
import { useReveal } from '../lib/motion'
import { useMeta } from '../lib/ready'
import { Img, SplitWords } from '../components/Media'
import { Pill } from '../components/ui'

export default function About() {
  useMeta(`About — ${site.name}`, about.intro)
  const ref = useRef(null)
  useReveal(ref)
  const n = (i) => <span className="text-gold">{String(i).padStart(2, '0')}</span>

  return (
    <div ref={ref}>
      {/* Intro: two columns, portrait + text */}
      <section className="wrap grid gap-12 pt-[clamp(130px,18vh,200px)] md:grid-cols-12" aria-labelledby="ab">
        <div className="md:col-span-5 md:sticky md:top-28 md:self-start">
          <Img media={about.portrait} ratio="4 / 5" eager reveal parallax={0.12} sizes="(max-width: 768px) 100vw, 40vw" />
          <p className="muted mt-3 text-[13px]">{about.portrait?.caption}</p>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <p className="eyebrow mb-6" data-reveal="up">About · {site.base}</p>
          <h1 id="ab" className="display text-[clamp(52px,7.6vw,124px)]" data-reveal="words"><SplitWords text={site.name} /></h1>
          <p className="display mt-4 text-[clamp(26px,2.6vw,40px)] italic text-gold" data-reveal="up">{site.role}</p>
          <p className="lead mt-10 text-ivory/90" data-reveal="up">{about.intro}</p>

          <div className="mt-20">
            <h2 className="eyebrow mb-8 border-b hairline pb-4">{n(1)} — Creative journey</h2>
            <ol className="space-y-0">
              {about.journey.map((j) => (
                <li key={j.year} className="grid grid-cols-12 gap-4 border-b hairline py-6" data-reveal="up">
                  <span className="display col-span-3 text-3xl text-gold">{j.year}</span>
                  <p className="col-span-9 text-ivory/85">{j.text}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-20 grid gap-12 sm:grid-cols-2">
            <div data-reveal="up">
              <h2 className="eyebrow mb-4">{n(2)} — Photography</h2>
              <p className="text-ivory/85">{about.photography}</p>
            </div>
            <div data-reveal="up">
              <h2 className="eyebrow mb-4">{n(3)} — Cinematography</h2>
              <p className="text-ivory/85">{about.cinematography}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="mt-[clamp(96px,14vw,200px)] bg-obsidian py-[clamp(80px,10vw,140px)]" aria-labelledby="ph">
        <div className="wrap">
          <h2 id="ph" className="eyebrow mb-10">{n(4)} — Artistic philosophy</h2>
          <div className="grid gap-12 md:grid-cols-3" data-reveal="stagger">
            {about.philosophy.map((p) => (
              <div key={p.title} className="border-t border-gold/40 pt-6">
                <h3 className="display text-[clamp(34px,3.4vw,52px)]">{p.title}</h3>
                <p className="muted mt-4 text-[17px]">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Approach + secondary image */}
      <section className="wrap mt-[clamp(96px,14vw,200px)] grid items-start gap-12 md:grid-cols-12" aria-labelledby="ap">
        <div className="md:col-span-6">
          <h2 id="ap" className="eyebrow mb-6">{n(5)} — Creative approach</h2>
          <p className="display text-[clamp(38px,4.4vw,68px)]" data-reveal="up">Four steps, <em className="text-gold">every time.</em></p>
          <ol className="mt-10">
            {about.approach.map((a, i) => (
              <li key={a.step} className="grid grid-cols-12 gap-4 border-b hairline py-6" data-reveal="up">
                <span className="col-span-2 text-sm text-mute">{String(i + 1).padStart(2, '0')}</span>
                <div className="col-span-10"><h3 className="display text-3xl">{a.step}</h3><p className="muted mt-2">{a.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <div className="md:col-span-5 md:col-start-8 md:mt-24">
          <Img media={about.secondary} ratio="3 / 4" reveal parallax={0.16} sizes="(max-width: 768px) 100vw, 40vw" />
          <p className="muted mt-3 text-[13px]">{about.secondary?.caption}</p>
        </div>
      </section>

      {/* Equipment */}
      <section className="wrap mt-[clamp(96px,14vw,200px)]" aria-labelledby="eq">
        <h2 id="eq" className="eyebrow mb-10 border-b hairline pb-4">{n(6)} — Equipment & tools</h2>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4" data-reveal="stagger">
          {about.equipment.map((g) => (
            <div key={g.group}>
              <h3 className="display text-3xl text-gold">{g.group}</h3>
              <ul className="mt-4 space-y-2 text-ivory/85">{g.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      {/* Experience + collaborations */}
      <section className="wrap mt-[clamp(96px,14vw,200px)] grid gap-16 md:grid-cols-12" aria-label="Experience and collaborations">
        <div className="md:col-span-6">
          <h2 className="eyebrow mb-10 border-b hairline pb-4">{n(7)} — Experience & achievements</h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-10" data-reveal="stagger">
            {about.achievements.map((a) => (
              <div key={a.label}><dt className="display text-[clamp(52px,6vw,96px)] leading-none">{a.figure}</dt><dd className="muted mt-2">{a.label}</dd></div>
            ))}
          </dl>
        </div>
        <div className="md:col-span-5 md:col-start-8">
          <h2 className="eyebrow mb-10 border-b hairline pb-4">{n(8)} — Collaborations</h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-3" data-reveal="stagger">
            {about.collaborations.map((c) => <li key={c} className="display text-[clamp(26px,2.6vw,38px)] text-ivory/85">{c}</li>)}
          </ul>
          <div className="mt-12"><Pill to="/contact" solid>Work with me</Pill></div>
        </div>
      </section>
    </div>
  )
}
