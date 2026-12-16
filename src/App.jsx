import { useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import SmoothScroll, { scrollTop, useLenis } from './components/SmoothScroll'
import ViewerProvider from './components/Viewer'
import Loader from './components/Loader'
import Nav from './components/Nav'
import Footer from './components/Footer'
import { ScrollTrigger } from './lib/motion'
import { ReadyCtx } from './lib/ready'
import Home from './pages/Home'
import Photography from './pages/Photography'
import Cinematography from './pages/Cinematography'
import Project from './pages/Project'
import About from './pages/About'
import Services from './pages/Services'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

const ease = [0.76, 0, 0.24, 1]

/** Every route enters behind a lifting curtain and leaves under a falling one. */
function Page({ children }) {
  return (
    <>
      <motion.div className="pointer-events-none fixed inset-0 z-[95] bg-obsidian" style={{ originY: 1 }}
        initial={{ scaleY: 0 }} animate={{ scaleY: 0 }} exit={{ scaleY: 1 }} transition={{ duration: 0.7, ease }} />
      <motion.div className="pointer-events-none fixed inset-0 z-[95] bg-obsidian" style={{ originY: 0 }}
        initial={{ scaleY: 1 }} animate={{ scaleY: 0, transition: { duration: 0.9, ease, delay: 0.05 } }} exit={{ scaleY: 0 }} />
      <motion.div initial={{ y: 80, opacity: 0.4 }} animate={{ y: 0, opacity: 1, transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1] } }} exit={{ opacity: 1 }}>
        {children}
      </motion.div>
    </>
  )
}

function Routed() {
  const location = useLocation()
  const lenis = useLenis()
  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={() => { scrollTop(lenis); requestAnimationFrame(() => ScrollTrigger.refresh()) }}>
      <Page key={location.pathname}>
        <main id="main">
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/photography" element={<Photography />} />
            <Route path="/photography/:category" element={<Photography />} />
            <Route path="/cinematography" element={<Cinematography />} />
            <Route path="/cinematography/:category" element={<Cinematography />} />
            <Route path="/work/:slug" element={<Project />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </Page>
    </AnimatePresence>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <ViewerProvider>
          <div className="grain">
            <Loader onDone={() => setReady(true)} />
            <Nav />
            <ReadyCtx.Provider value={ready}>
              <Routed />
            </ReadyCtx.Provider>
          </div>
        </ViewerProvider>
      </SmoothScroll>
    </MotionConfig>
  )
}
