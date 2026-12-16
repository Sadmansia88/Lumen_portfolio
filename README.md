# Elias Varo — Cinematic Photography & Film Portfolio

React + Vite + Tailwind CSS v4, with GSAP ScrollTrigger, Lenis smooth scrolling, Framer Motion and Lucide icons.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in /dist
npm run preview    # serve the build locally
```

## Pages

| Route | Page |
| --- | --- |
| `/` | Home: cinematic video hero, featured photo grid, pinned horizontal film reel, vision, archive masonry, services |
| `/photography` | Nine photography disciplines, each with a large cover |
| `/photography/:category` | One discipline: cover, masonry gallery with lightbox, its projects |
| `/cinematography` and `/cinematography/:category` | Films grouped by category, hover-preview, fullscreen player |
| `/work/:slug` | Editorial case study for any photo or film project |
| `/about`, `/services`, `/contact` | About, services with rates, inquiry form |

## Editing content: no code needed

Everything visitors read or see is in `src/content/*.json`: `site`, `about`, `projects`, `categories` and `services`.

**The easy way is Pages CMS.** Go to https://app.pagescms.org, sign in with GitHub and open this repository. Each file opens as a form with Bangla and English labels. Upload photos with the image buttons, paste YouTube or Vimeo links for films, then press **Save**. Every save is a commit, and GitHub Actions publishes the site again in about two minutes. The CMS setup lives in `.pages.yml`.

Photos are stored in `public/media/img/`. The layout reads each photo's shape by itself.

## Contact form

Without configuration, the form checks what the visitor typed, then hands the message to their email app or lets them copy it. It never claims a message was sent. To get submissions by email, create a free form endpoint (Formspree, Web3Forms or Getform) and paste it into the **Contact form endpoint** field in Pages CMS (`site.json`), or set it in `.env`:

```
VITE_FORM_ENDPOINT=https://formspree.io/f/xxxxxxx
```

## Deploying

- **Any static host (default):** uses hash URLs (`/#/about`) and needs no server setup.
- **Clean URLs:** build with `VITE_ROUTER=browser npm run build`. Your host also has to send unknown paths to `index.html`. Vercel: the included `vercel.json`. Netlify: the included `public/_redirects`.
- **Sub-folder hosting:** `VITE_BASE=./ npm run build`.

## Motion & accessibility

- Lenis drives smooth scrolling from GSAP's ticker, so ScrollTrigger stays in sync.
- Scroll reveals are declarative: add `data-reveal="up" | "img" | "words" | "stagger"` or `data-parallax="0.15"` inside any page that calls `useReveal(ref)` (`src/lib/motion.js`).
- With `prefers-reduced-motion`, smooth scrolling, the loader, parallax, reveals, and the pinned reel are turned off, the grain stops moving, and every element shows in its final state.
- The site has a skip link, focus outlines, a focus-managed lightbox and player (Esc to close, arrow keys and swipe to move between photos), aria labels and per-page titles and descriptions.
