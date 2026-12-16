import { useState } from 'react'
import { toMedia } from '../data/media'

/**
 * Lazy, responsive image with a soft fade-in. Reserves its space from the
 * image's own ratio (or `ratio` prop) so nothing jumps while loading.
 * reveal → curtain-wipe on scroll · parallax → drift amount (0.1–0.3)
 */
export function Img({ media, ratio, alt, className = '', imgClass = '', reveal = false, parallax = 0, eager = false, sizes = '(max-width: 768px) 100vw, 50vw', fill = false }) {
  const m = toMedia(media)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  if (!m) return null
  // shape known (ratio prop, sample size, or fill) → fixed box; otherwise the photo keeps its own shape
  const boxed = fill || !!ratio || !!(m.w && m.h)
  const style = fill ? undefined : boxed ? { aspectRatio: ratio || `${m.w} / ${m.h}` } : loaded ? undefined : { minHeight: 220 }
  const srcSet = m.sm ? `${m.sm} 820w, ${m.src} ${Math.max(m.w || 0, m.h || 0) > 1900 ? 2100 : 1800}w` : undefined
  return (
    <figure className={`${fill ? 'absolute inset-0' : 'relative'} overflow-hidden bg-obsidian ${className}`} style={style} data-reveal={reveal ? 'img' : undefined}>
      <div className={boxed ? `absolute inset-0 ${parallax ? 'scale-[1.18]' : ''}` : ''} data-parallax={boxed && parallax ? parallax : undefined}>
        {failed ? (
          <div className="grid h-full min-h-[160px] w-full place-items-center p-4 text-center text-[13px] text-mute">Photo not found: {decodeURI(m.src.split('/').pop())}</div>
        ) : (
          <img
            src={m.src} srcSet={srcSet} sizes={sizes} alt={alt ?? m.caption ?? ''}
            loading={eager ? 'eager' : 'lazy'} decoding="async" fetchpriority={eager ? 'high' : undefined}
            onLoad={() => setLoaded(true)} onError={() => setFailed(true)}
            className={`${boxed ? 'h-full w-full object-cover' : 'h-auto w-full'} transition-[opacity,filter] duration-[1.2s] ${loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-md'} ${imgClass}`}
          />
        )}
      </div>
    </figure>
  )
}

/** Split a line into masked words for the word-rise reveal. */
export function SplitWords({ text, className = '' }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} aria-hidden="true" className="w inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-top">
          <span className="inline-block">{w}&nbsp;</span>
        </span>
      ))}
    </span>
  )
}

export function isEmbed(url = '') { return /youtube\.com|youtu\.be|vimeo\.com/.test(url) }
export function embedUrl(url) {
  const yt = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?autoplay=1&rel=0&modestbranding=1`
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?autoplay=1&title=0&byline=0`
  return url
}
