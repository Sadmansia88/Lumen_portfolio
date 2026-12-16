import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Maximize, X } from 'lucide-react'
import { toMedia } from '../data/media'
import { useLenis } from './SmoothScroll'
import { embedUrl, isEmbed } from './Media'

const Ctx = createContext({ openPhotos: () => {}, openVideo: () => {} })
export const useViewer = () => useContext(Ctx)

/** Fullscreen photo lightbox + fullscreen video player, available to every page. */
export default function ViewerProvider({ children }) {
  const [photos, setPhotos] = useState(null) // { items, index }
  const [film, setFilm] = useState(null) // { src, title, poster }
  const lenis = useLenis()
  const lastFocus = useRef(null)

  const openPhotos = useCallback((items, index = 0) => { lastFocus.current = document.activeElement; setPhotos({ items: items.map(toMedia), index }) }, [])
  const openVideo = useCallback((v) => { lastFocus.current = document.activeElement; setFilm(v) }, [])
  const close = useCallback(() => { setPhotos(null); setFilm(null); lastFocus.current?.focus?.() }, [])

  const open = !!(photos || film)
  useEffect(() => {
    if (!open) return
    lenis?.stop(); document.documentElement.style.overflow = 'hidden'
    return () => { lenis?.start(); document.documentElement.style.overflow = '' }
  }, [open, lenis])

  return (
    <Ctx.Provider value={{ openPhotos, openVideo }}>
      {children}
      <AnimatePresence>
        {photos && <Lightbox key="lb" state={photos} setState={setPhotos} onClose={close} />}
        {film && <FilmPlayer key="fp" film={film} onClose={close} />}
      </AnimatePresence>
    </Ctx.Provider>
  )
}

function Shell({ label, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => { ref.current?.focus() }, [])
  return (
    <motion.div
      ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label}
      className="fixed inset-0 z-[100] flex flex-col bg-ink/97 outline-none backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-12 w-12 place-items-center rounded-full border border-ivory/20 text-ivory transition hover:border-gold hover:text-gold md:right-8 md:top-6">
        <X size={20} strokeWidth={1.5} />
      </button>
      {children}
    </motion.div>
  )
}

function Lightbox({ state, setState, onClose }) {
  const { items, index } = state
  const [dir, setDir] = useState(0)
  const go = useCallback((d) => { setDir(d); setState((s) => ({ ...s, index: (s.index + d + s.items.length) % s.items.length })) }, [setState])
  const touch = useRef(null)
  const cur = items[index]

  useEffect(() => {
    const k = (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [go])
  // preload neighbours
  useEffect(() => { [1, -1].forEach((d) => { const n = items[(index + d + items.length) % items.length]; if (n) new Image().src = n.src }) }, [index, items])

  return (
    <Shell label="Photo viewer" onClose={onClose}>
      <div
        className="relative flex flex-1 items-center justify-center px-4 pb-4 pt-20 md:px-24"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - (touch.current ?? 0); if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1) }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <AnimatePresence mode="popLayout" custom={dir} initial={false}>
          <motion.img
            key={cur.src} src={cur.src} alt={cur.caption || ''}
            custom={dir}
            initial={{ opacity: 0, x: dir * 60, scale: 0.98 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: dir * -60 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-h-[78vh] max-w-full select-none object-contain shadow-2xl"
            draggable={false}
          />
        </AnimatePresence>
        {items.length > 1 && (
          <>
            <button onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full text-ivory/70 transition hover:text-gold md:grid md:left-6"><ChevronLeft size={30} strokeWidth={1} /></button>
            <button onClick={() => go(1)} aria-label="Next photo" className="absolute right-2 top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full text-ivory/70 transition hover:text-gold md:grid md:right-6"><ChevronRight size={30} strokeWidth={1} /></button>
          </>
        )}
      </div>
      <div className="wrap flex items-center justify-between gap-6 pb-6 text-sm">
        <p className="text-ivory/90">{cur.caption}</p>
        <p className="muted tabular-nums">{String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</p>
      </div>
    </Shell>
  )
}

function FilmPlayer({ film, onClose }) {
  const box = useRef(null)
  const full = () => { const el = box.current?.querySelector('video') || box.current; el?.requestFullscreen?.().catch(() => {}) }
  return (
    <Shell label={`Video: ${film.title}`} onClose={onClose}>
      <div className="flex flex-1 flex-col items-center justify-center px-4 pb-8 pt-20 md:px-16" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <motion.div ref={box} className="relative aspect-video w-full max-w-[1400px] overflow-hidden bg-black"
          initial={{ clipPath: 'inset(45% 0% 45% 0%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} exit={{ clipPath: 'inset(45% 0% 45% 0%)' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}>
          {isEmbed(film.src)
            ? <iframe src={embedUrl(film.src)} title={film.title} className="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
            : <video src={film.src} poster={film.poster} controls autoPlay playsInline className="h-full w-full" />}
        </motion.div>
        <div className="mt-5 flex w-full max-w-[1400px] items-center justify-between gap-4">
          <p className="display text-2xl md:text-3xl">{film.title}</p>
          {!isEmbed(film.src) && (
            <button onClick={full} className="inline-flex items-center gap-2 text-sm text-mute transition hover:text-gold"><Maximize size={16} /> Fullscreen</button>
          )}
        </div>
      </div>
    </Shell>
  )
}
