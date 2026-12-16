import { createContext, useContext, useEffect } from 'react'
/** true once the first-load curtain has lifted — the hero waits for it. */
export const ReadyCtx = createContext(false)
export const useReady = () => useContext(ReadyCtx)

/** Per-page <title> and meta description for SEO and sharing. */
export function useMeta(title, description) {
  useEffect(() => {
    document.title = title
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}
