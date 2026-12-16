import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

// Hash routing works on any static host with zero config; set VITE_ROUTER=browser
// for clean URLs on hosts with SPA fallback (Vercel, Netlify — see README).
const Router = import.meta.env.VITE_ROUTER === 'browser' ? BrowserRouter : HashRouter

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <App />
    </Router>
  </StrictMode>,
)
