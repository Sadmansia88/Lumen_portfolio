import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy } from 'lucide-react'
import { site } from '../data/site'
import { budgets, projectTypes } from '../data/services'
import { useReveal } from '../lib/motion'
import { useMeta } from '../lib/ready'
import { SplitWords } from '../components/Media'
import { Magnetic, SocialIcon } from '../components/ui'

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow block">{label}</label>
      {children}
      {error && <p id={`${id}-err`} className="mt-2 text-sm text-[#d98b93]" role="alert">{error}</p>}
    </div>
  )
}

const empty = { name: '', email: '', type: '', budget: '', details: '', company: '' }

export default function Contact() {
  useMeta(`Contact — ${site.name}`, `Start a collaboration with ${site.name}. ${site.availability}.`)
  const ref = useRef(null)
  useReveal(ref)
  const [f, setF] = useState(empty)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | error | manual
  const [copied, setCopied] = useState(false)
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!f.name.trim()) e.name = 'Please add your name.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Please add a valid email.'
    if (!f.type) e.type = 'Choose the closest project type.'
    if (f.details.trim().length < 20) e.details = 'A couple of sentences about the project helps a lot.'
    setErrors(e)
    return !Object.keys(e).length
  }

  const message = `Name: ${f.name}\nEmail: ${f.email}\nProject type: ${f.type}\nBudget: ${f.budget || '—'}\n\n${f.details}`

  const submit = async (e) => {
    e.preventDefault()
    if (f.company) return // honeypot
    if (!validate()) return
    if (!site.formEndpoint) { setStatus('manual'); return }
    setStatus('sending')
    try {
      const r = await fetch(site.formEndpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: f.name, email: f.email, projectType: f.type, budget: f.budget, details: f.details, _subject: `New inquiry — ${f.type}` }),
      })
      if (!r.ok) throw new Error(r.status)
      setStatus('sent'); setF(empty)
    } catch { setStatus('error') }
  }

  const copy = async () => { try { await navigator.clipboard.writeText(message); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* clipboard blocked */ } }
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(`Collaboration inquiry — ${f.type || 'new project'}`)}&body=${encodeURIComponent(message)}`

  const chips = (key, list) => (
    <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-labelledby={`${key}-l`}>
      {list.map((o) => (
        <button type="button" role="radio" aria-checked={f[key] === o} key={o} onClick={() => setF((s) => ({ ...s, [key]: s[key] === o ? '' : o }))}
          className={`min-h-[44px] rounded-full border px-4 py-2 text-sm transition ${f[key] === o ? 'border-gold bg-gold text-ink' : 'border-ivory/15 text-ivory/80 hover:border-gold'}`}>{o}</button>
      ))}
    </div>
  )

  return (
    <div ref={ref}>
      <section className="wrap grid gap-16 pt-[clamp(130px,18vh,200px)] md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="eyebrow mb-6" data-reveal="up">Contact · {site.availability}</p>
          <h1 className="display text-[clamp(60px,9vw,150px)]" data-reveal="words"><SplitWords text="Let’s make" /><br /><em className="text-gold"><SplitWords text="something." /></em></h1>
          <p className="lead mt-8 max-w-[40ch] text-ivory/85" data-reveal="up">
            I take on a limited number of commissions each season so every project gets real attention. Whether it is a single portrait, a wedding or a film, I’d love to hear what you are imagining.
          </p>
          <div className="mt-12 space-y-6" data-reveal="stagger">
            <div><p className="eyebrow">Email</p><a href={`mailto:${site.email}`} className="link-underline mt-1 inline-block text-xl">{site.email}</a></div>
            <div><p className="eyebrow">Phone</p><p className="mt-1 text-xl">{site.phone}</p></div>
            <div><p className="eyebrow">Based in</p><p className="mt-1 text-xl">{site.base}</p></div>
          </div>
          <ul className="mt-12 flex flex-wrap gap-3" aria-label="Social media">
            {[...site.socials, { label: 'Email', href: `mailto:${site.email}`, icon: 'email' }].map((s) => (
              <li key={s.label}>
                <Magnetic href={s.href} strength={0.25} className="items-center gap-2 rounded-full border border-ivory/15 px-4 py-3 text-sm text-ivory/85 hover:border-gold hover:text-gold" aria-label={s.label}>
                  <SocialIcon name={s.icon} size={16} /> {s.label}
                </Magnetic>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-6 md:col-start-7">
          <AnimatePresence mode="wait">
            {status === 'sent' ? (
              <motion.div key="ok" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="border-t border-gold pt-10">
                <p className="display text-5xl">Thank you.</p>
                <p className="lead mt-4 text-ivory/85">Your message is in. I reply to every inquiry within two working days.</p>
                <button onClick={() => setStatus('idle')} className="mt-8 text-gold link-underline">Send another message</button>
              </motion.div>
            ) : status === 'manual' ? (
              <motion.div key="manual" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="border-t border-gold pt-10">
                <p className="display text-4xl">Almost there.</p>
                <p className="mt-4 text-ivory/85">Online sending isn’t switched on for this site yet, so nothing has been sent. Open it in your email app, or copy it and send it to <span className="text-gold">{site.email}</span>.</p>
                <pre className="mt-6 max-h-60 overflow-auto whitespace-pre-wrap bg-obsidian p-5 text-sm text-ivory/80">{message}</pre>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href={mailto} className="rounded-full bg-gold px-6 py-3 text-ink">Open in email app</a>
                  <button onClick={copy} className="inline-flex items-center gap-2 rounded-full border border-ivory/20 px-6 py-3 hover:border-gold">{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy message'}</button>
                  <button onClick={() => setStatus('idle')} className="px-2 py-3 text-mute hover:text-ivory">Edit</button>
                </div>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate className="space-y-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <p className="display text-[clamp(30px,3vw,44px)]">Tell me about your project</p>
                <div className="grid gap-10 sm:grid-cols-2">
                  <Field id="name" error={errors.name} label="Name">
                    <input id="name" className="field" autoComplete="name" value={f.name} onChange={set('name')} placeholder="Your full name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-err' : undefined} />
                  </Field>
                  <Field id="email" error={errors.email} label="Email">
                    <input id="email" type="email" className="field" autoComplete="email" value={f.email} onChange={set('email')} placeholder="you@example.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-err' : undefined} />
                  </Field>
                </div>
                <div>
                  <p id="type-l" className="eyebrow">Project type</p>
                  {chips('type', projectTypes)}
                  {errors.type && <p className="mt-2 text-sm text-[#d98b93]" role="alert">{errors.type}</p>}
                </div>
                <div>
                  <p id="budget-l" className="eyebrow">Budget range <span className="text-mute/70">· optional</span></p>
                  {chips('budget', budgets)}
                </div>
                <Field id="details" error={errors.details} label="Project details">
                  <textarea id="details" rows={5} className="field resize-none" value={f.details} onChange={set('details')} placeholder="Dates, location, the story, references you love…" aria-invalid={!!errors.details} aria-describedby={errors.details ? 'details-err' : undefined} />
                </Field>
                <input type="text" name="company" value={f.company} onChange={set('company')} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
                {status === 'error' && <p className="text-sm text-[#d98b93]" role="alert">Something went wrong sending your message. Please try again, or email {site.email} directly.</p>}
                <div className="flex flex-wrap items-center gap-6">
                  <Magnetic type="submit" className="group relative items-center gap-3 overflow-hidden rounded-full bg-gold px-9 py-5 text-ink disabled:opacity-60" disabled={status === 'sending'}>
                    <span className="absolute inset-0 origin-bottom scale-y-0 bg-ivory transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-y-100" />
                    <span className="relative">{status === 'sending' ? 'Sending…' : 'Send inquiry'}</span>
                  </Magnetic>
                  <p className="muted text-sm">I reply within two working days.</p>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  )
}
