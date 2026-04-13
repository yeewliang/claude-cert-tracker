# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Interactive study tracker for the Claude Certified Architect – Foundations certification exam. Single-page React app with Firebase cloud persistence (anonymous auth + Firestore). Deployed to Vercel.

## Commands

- `npm run dev` — Start Vite dev server (http://localhost:5173)
- `npm run build` — Production build to `dist/`
- `npm run preview` — Preview production build locally

No test framework or linter is configured.

## Architecture

Single-page React app (React 18) bundled with Vite. No router — tab-based navigation managed via `activeTab` state in `App.jsx`.

**`src/App.jsx`** — Entire UI in one component. Contains all inline styles, tab rendering (overview, courses, domains, exercises, milestones), progress calculation, and state management. State shape: `{ courses, topics, exercises, steps, milestones }` — each is a map of `id → boolean`.

**`src/data.js`** — Static exam content: `DOMAINS` (5 exam domains with topics), `COURSES` (9 Skilljar courses), `EXERCISES` (4 hands-on exercises with steps), `MILESTONES` (6 final milestones). IDs are used as keys in the state maps (e.g., `d1-0` for domain 1 topic 0, `e2-s3` for exercise 2 step 3).

**`src/firebase.js`** — Firebase init, anonymous auth (`signInAnon`, `onAuth`), and Firestore helpers (`loadProgress`, `saveProgress`). Stores one document per user at `certProgress/{uid}`.

**`src/main.jsx`** — React entry point, renders `<App />`.

## Key Patterns

- **Persistence**: Debounced Firestore saves (1.2s) with localStorage as offline fallback. On first auth, local data migrates to Firestore.
- **Progress tracking**: Overall percentage is computed from all checkable items across all categories (courses + topics + exercises + steps + milestones).
- **Environment**: Firebase config via `VITE_FIREBASE_*` env vars (see `.env.example`). The `.env` file is gitignored.
- **Deployment**: Vercel with SPA rewrite configured in `vercel.json`.
- **Styling**: All inline styles — no CSS files or CSS-in-JS library.
