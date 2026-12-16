import { toMedia, video } from './media'
import { photoCategories, filmCategories } from './categories'
import { CONTENT } from './site'

// Projects come from content.js. Missing fields are filled with safe defaults
// so a half-finished entry never breaks the page.
const slugify = (t) => String(t || 'project').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const projects = (CONTENT.projects || []).map((p, i) => {
  const gallery = (p.gallery || []).map(toMedia).filter(Boolean)
  const cover = toMedia(p.cover) || gallery[0] || null
  return {
    summary: '', overview: '', concept: '', story: '', role: '', client: '', location: '', year: '',
    ...p,
    slug: p.slug || `${slugify(p.title)}-${i}`,
    type: p.type === 'film' ? 'film' : 'photo',
    cover,
    gallery: gallery.length ? gallery : cover ? [cover] : [],
    video: video(p.video),
    responsibilities: (p.responsibilities || []).filter(Boolean),
    production: p.production || [],
    credits: p.credits || [],
  }
})

// ───────── query helpers (used by the pages) ─────────
export const photoProjects = projects.filter((p) => p.type === 'photo')
export const filmProjects = projects.filter((p) => p.type === 'film')
export const getProject = (slug) => projects.find((p) => p.slug === slug)
export const categoryTitle = (p) =>
  (p.type === 'photo' ? photoCategories : filmCategories).find((c) => c.slug === p.category)?.title || p.category
export const projectsIn = (type, category) => projects.filter((p) => p.type === type && p.category === category)
export function relatedTo(p, n = 3) {
  const same = projects.filter((q) => q.slug !== p.slug && q.type === p.type)
  const other = projects.filter((q) => q.slug !== p.slug && q.type !== p.type && q.featured)
  return [...same.filter((q) => q.featured), ...same.filter((q) => !q.featured), ...other].slice(0, n)
}
