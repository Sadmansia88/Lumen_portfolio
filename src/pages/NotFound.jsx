import { site } from '../data/site'
import { useMeta } from '../lib/ready'
import { Pill } from '../components/ui'

export default function NotFound() {
  useMeta(`Not found — ${site.name}`)
  return (
    <section className="wrap flex min-h-[80svh] flex-col justify-center pt-32">
      <p className="eyebrow mb-6">404 · Scene missing</p>
      <h1 className="display text-[clamp(60px,11vw,180px)]">This frame <em className="text-gold">didn’t make the cut.</em></h1>
      <div className="mt-10 flex flex-wrap gap-3"><Pill to="/" solid>Back to home</Pill><Pill to="/photography">Photography</Pill></div>
    </section>
  )
}
