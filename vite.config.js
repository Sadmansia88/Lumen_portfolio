import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// VITE_BASE=./ builds a portable bundle (any folder, hash routing).
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) return 'motion-gsap'
          if (id.includes('node_modules/framer-motion') || id.includes('node_modules/motion')) return 'motion-fm'
          if (id.includes('node_modules/react')) return 'react'
        },
      },
    },
  },
})
