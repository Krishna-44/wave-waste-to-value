# Waste‑to‑Value Optimizer (Vite + React + TS)

> Run locally with Node and npm only. No third‑party launchers or "Lovable" tools required.

## Quick Start (ZIP download)
1. Download the repository ZIP from GitHub and unzip it.
2. Open the folder in VS Code.
3. Open the integrated terminal (View → Terminal) and run:
```bash
npm install
npm run dev
```
4. Open `http://localhost:5173` in your browser.

## Quick Start (git clone)
```bash
git clone <your-repo-url>.git
cd WAVE---waste-to-value-main
npm install
npm run dev
```
Then visit `http://localhost:5173`.

## Scripts
- `npm run dev`: Start Vite dev server on `localhost:5173` (strict port).
- `npm run build`: Production build to `dist/`.
- `npm run build:dev`: Development-mode build.
- `npm run preview`: Serve the built app locally for preview.
- `npm run lint`: Lint the codebase.

## Tech Stack
- React 18 + TypeScript
- Vite 5
- Tailwind CSS + shadcn/ui components
- React Router
- TanStack Query

## Environment Variables
No environment variables are required to run the UI locally. Supabase integration files exist but are not required for basic local usage.

## Production Build
```bash
npm run build
npm run preview
```
Then open the printed local preview URL (defaults to `http://localhost:4173`).

## Troubleshooting
- **Port in use**: The dev server uses port `5173` with `strictPort: true`. If it’s busy, stop the other app or change the port in `vite.config.ts`.
- **Browser can’t connect**: Ensure the terminal running `npm run dev` is still active and no firewall is blocking `localhost:5173`.
- **Node version**: Use an active LTS (Node 18+ recommended). If you see install errors, update Node and try again.

## Project Structure (high level)
```
src/
  pages/              # Route pages (Dashboard, Forecasts, Risk Analyzer, ...)
  components/         # UI components (including shadcn/ui)
  integrations/       # Optional integrations (e.g., supabase)
  main.tsx            # App bootstrap
  App.tsx             # Router + providers
```

## License
Add your preferred license here (e.g., MIT).
# WAVE---waste-to-value-main
