import { toMedia } from './media'
import { CONTENT } from './site'

export const services = (CONTENT.services || []).map((s, i) => ({ slug: s.slug || `service-${i}`, includes: [], ...s, image: toMedia(s.image) }))
export const projectTypes = CONTENT.projectTypes || []
export const budgets = CONTENT.budgets || []
