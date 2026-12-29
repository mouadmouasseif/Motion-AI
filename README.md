# MOTION AI — Official Website

**ANALYZE. IMPROVE. WIN.**  
Founded & Developed by **Mouad Mouasseif**.

Official brand showcase and product discovery platform for the **MOTION AI** sports technology ecosystem—connecting sports science, artificial intelligence, biomechanics, video analysis, and race management across five specialized applications:

- **RowMotion AI** — Rowing / Biomechanics & Performance Analysis (`/apps/rowmotion-ai` · `https://rowmotionai.vercel.app/`)
- **RowMotion RACE** — Rowing / Race Management (`/apps/rowmotion-race` · `https://rowmotion-race.vercel.app/`)
- **BasketMotion AI** — Basketball / AI Performance Analysis (`/apps/basketmotion-ai` · `https://basketmotion-ai.vercel.app/`)
- **SailMotion AI** — Sailing / Biomechanics & Performance Analysis (`/apps/sailmotion-ai` · `https://sailmotion-ai.vercel.app/`)
- **SailMotion RACE** — Sailing / Race Management (`/apps/sailmotion-race` · `https://sailmotion-race.vercel.app/`)

## Tech Stack

- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **Motion (`motion/react`)**
- **Lucide React**

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Start the development server on port `3000`:

```bash
npm run dev
```

3. Type-check and build for production:

```bash
npm run lint
npm run build
```

## Customization & Placeholders

- **Founder Website**: Linked directly to `https://mouadmouasseif.vercel.app/` (`FOUNDER_WEBSITE` in `src/data/ecosystem.ts`).
- **Live Application URLs**: Configured in `src/data/ecosystem.ts` (`liveUrl` per application).
- **Social Media Channels**: Update `SOCIAL_PLACEHOLDERS` in `src/components/ContactSection.tsx` with official Instagram, LinkedIn, and GitHub links.
- **Contact Form Submission**: Wire the validated form handler in `src/components/ContactSection.tsx` to your preferred mail API or form endpoint.

## Deployment on Vercel

This repository includes `vercel.json` configured for SPA fallback routing so direct links to `/apps/rowmotion-ai`, `/apps/rowmotion-race`, `/apps/basketmotion-ai`, `/apps/sailmotion-ai`, and `/apps/sailmotion-race` resolve cleanly.

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the project in **Vercel**.
3. Use the default Vite build settings:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Deploy.
