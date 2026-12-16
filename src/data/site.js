// All words, photos and videos come from src/content/*.json — edit them in Pages CMS
// (https://app.pagescms.org) or by hand. The site rebuilds itself on every change.
import { toMedia } from './media'
import siteJson from '../content/site.json'
import aboutJson from '../content/about.json'
import categoriesJson from '../content/categories.json'
import projectsJson from '../content/projects.json'
import servicesJson from '../content/services.json'

export const CONTENT = { site: siteJson, about: aboutJson, ...categoriesJson, ...projectsJson, ...servicesJson }
const S = CONTENT.site || {}
const A = CONTENT.about || {}

export const site = {
  name: 'Your Name', role: 'Photographer & Cinematographer', tagline: '', headline: ['Capturing moments.', 'Creating stories.'],
  base: '', email: '', phone: '', availability: '', intro: '', vision: '', socials: [],
  ...S,
  formEndpoint: S.formEndpoint || import.meta.env.VITE_FORM_ENDPOINT || '',
}

export const about = {
  intro: '', journey: [], photography: '', cinematography: '', philosophy: [], approach: [],
  equipment: [], achievements: [], collaborations: [],
  ...A,
  portrait: toMedia(A.portrait),
  secondary: toMedia(A.secondary),
}

export const sampleNote = S.footerNote || ''
