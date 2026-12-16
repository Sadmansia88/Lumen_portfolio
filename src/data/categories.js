import { toMedia } from './media'
import { CONTENT } from './site'

const norm = (list = []) => list.map((c) => ({ ...c, cover: toMedia(c.cover) }))

export const photoCategories = norm(CONTENT.photoCategories)
export const filmCategories = norm(CONTENT.filmCategories)
