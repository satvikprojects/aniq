# ANIQ Unisex Salon, Spa & Tattoos — Visitor Website Demo

Multi-branch visitor website demo for **ANIQ Unisex Salon, Spa & Tattoos** (Kothapet Flagship, Vanasthalipuram, and Nalgonda).

## Quick Start

```bash
# 1. Install dependencies (first time only)
npm install

# 2. Start local development server (http://localhost:5173)
npm run dev

# 3. Type-check TypeScript
npm run typecheck

# 4. Build production bundle into dist/
npm run build

# 5. Preview the production build locally
npm run preview
```

## Available Scripts

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Starts Vite dev server with Hot Module Replacement on `http://localhost:5173` |
| `npm run build` | Runs `tsc -b` and builds the optimized production bundle into `dist/` |
| `npm run preview` | Serves the production `dist/` build locally for final testing |
| `npm run typecheck` | Runs `tsc --noEmit` to check all TypeScript types |

## Exposing Locally with ngrok

`vite.config.ts` already has `server: { allowedHosts: true }` configured so ngrok hosts are not blocked.

1. Start the dev server:
   ```bash
   npm run dev
   ```
2. In a second terminal, start ngrok pointing to port `5173`:
   ```bash
   ngrok http 5173
   ```
3. Open the generated `https://*.ngrok-free.dev` URL on mobile or share with the client.

## Project Documentation

- `docs/PRD_SRS.md` — Full product requirements & specifications (Phase A visitor demo + Phase B backend)
- `docs/FRONTEND_STYLE_AND_ARCHITECTURE.md` — 60/30/10 design tokens, typography, motion & folder architecture
- `docs/COMPLETE_FEATURES_AND_GROWTH_MASTERPLAN.md` — Complete 87-feature catalog, WhatsApp automation & salon growth playbook
