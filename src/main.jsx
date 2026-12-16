import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

// Clean URLs (/about) let Google index every page. Each route gets its own
// index.html at build time (tools/prerender-routes.mjs), so GitHub Pages serves them directly.
// VITE_ROUTER=hash falls back to /#/about for hosts that can't do that.
const useHash = import.meta.env.VITE_ROUTER === 'hash'
const base = import.meta.env.BASE_URL.replace(/\/$/, '')

// Old shared links like …/#/about keep working: move them to …/about.
if (!useHash && location.hash.startsWith('#/')) {
  history.replaceState(null, '', base + location.hash.slice(1))
}

const Router = useHash ? HashRouter : BrowserRouter
const routerProps = useHash ? {} : { basename: base || '/' }

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router {...routerProps}>
      <App />
    </Router>
  </StrictMode>,
)
