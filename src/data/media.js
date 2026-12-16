// Turns what content.js says ("photo.jpg", { photo, caption }, a URL) into a media object.
const BASE = import.meta.env.BASE_URL
const isUrl = (s) => /^(https?:)?\/\//.test(s) || s.startsWith('/') || s.startsWith('data:')

// Pixel sizes of the bundled sample images (they also ship an 800px "-sm" copy).
// Your own photos don't need an entry: their shape is read when they load.
const DIMS = {
  'concept-1': [1800, 1200], 'concept-2': [1200, 1600], 'concept-3': [1400, 1400],
  'desert-1': [2100, 900], 'desert-2': [1800, 1200],
  'event-1': [1800, 1200], 'event-2': [2100, 900], 'event-3': [1200, 1600], 'event-4': [1800, 1200],
  'fashion-1': [1200, 1800], 'fashion-2': [1200, 1600], 'fashion-3': [1200, 1600], 'fashion-4': [1800, 1200],
  'interior-1': [2100, 900], 'interior-2': [1800, 1200], 'interior-3': [1200, 1600],
  'landscape-1': [2100, 900], 'landscape-2': [1800, 1200], 'landscape-3': [1800, 1200], 'landscape-4': [1200, 1600], 'landscape-5': [2100, 900],
  'lifestyle-1': [1800, 1200], 'lifestyle-2': [1200, 1600], 'lifestyle-3': [1800, 1200],
  'model-1': [1200, 1800], 'model-2': [1200, 1600],
  'music-1': [2100, 900], 'music-2': [1800, 1200], 'music-3': [1200, 1600],
  'portrait-1': [1200, 1600], 'portrait-2': [1200, 1600], 'portrait-3': [1800, 1200], 'portrait-4': [1200, 1800], 'portrait-5': [1200, 1600],
  'product-1': [1200, 1600], 'product-2': [1400, 1400], 'product-3': [1800, 1200],
  'road-1': [2100, 900], 'road-2': [1800, 1200],
  'streaks-1': [2100, 900], 'streaks-2': [1800, 1200],
  'street-1': [1800, 1200], 'street-2': [1200, 1600], 'street-3': [2100, 900], 'street-4': [1800, 1200],
  'wedding-1': [1800, 1200], 'wedding-2': [1200, 1600], 'wedding-3': [1800, 1200], 'wedding-4': [1200, 1800],
}

/** img('photo.jpg', 'caption') → { src, sm, w, h, caption } */
export function img(file, caption = '') {
  if (!file) return null
  file = String(file).trim().replace(/^\/?(public\/)?media\/img\//, '')
  if (isUrl(file)) return { src: file, sm: null, w: null, h: null, caption }
  const stem = file.replace(/\.(jpe?g|png|webp|gif)$/i, '')
  const known = DIMS[stem]
  return {
    src: `${BASE}media/img/${encodeURI(file)}`,
    sm: known ? `${BASE}media/img/${stem}-sm.jpg` : null,
    w: known?.[0] ?? null, h: known?.[1] ?? null, caption,
  }
}

/** video('film.mp4') → url · YouTube/Vimeo/any URL passes straight through */
export function video(file) {
  if (!file) return null
  file = String(file).trim().replace(/^\/?(public\/)?media\/video\//, '')
  return isUrl(file) ? file : `${BASE}media/video/${encodeURI(file)}`
}

/** Accepts "photo.jpg", { photo, caption }, or an already-resolved media object. */
export function toMedia(m) {
  if (!m) return null
  if (typeof m === 'string') return img(m)
  if (m.src) return m
  return img(m.photo || m.file || m.image, m.caption || '')
}
