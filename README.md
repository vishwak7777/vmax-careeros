# CareerOS — Autonomous Student Career Navigation System

> Built for **PromptWars • CareerOS Challenge by ACE Engineering College**

CareerOS is a zero-login, production-grade AI career operating system that guides students from **Class 10 stream discovery** through **B.Tech skill & project execution** to **first job & internship offers**.

## Competition Guarantees

- **Zero Login Wall**: Opens and works immediately in an Incognito browser with full interactive functionality—no sign-up or authentication required.
- **No Exposed API Keys**: `GEMINI_API_KEY` is read exclusively on the Express backend (`process.env.GEMINI_API_KEY`), never bundled into client code, with instant **Smart Demo Mode** available even when no API key is configured.

## Connected CareerOS Architecture

| Module | Block | Capabilities |
|---|---|---|
| **Agent Command Center** | **Block 8** | Priority weekly action queue, real-time readiness score ring, and context-aware CareerOS Co-Pilot |
| **Discover Career** | **Block 1** | Interactive stream & role discovery ranked by verified skill overlap with 1-click lock into Block 2 & Block 8 |
| **Dynamic Roadmap** | **Block 2** | Adaptive 4-phase trajectory with instant track pivoting |
| **Project Studio** | **Block 4** | Recruiter-ready project blueprints with copyable GitHub `README.md` and 1-click MVP push to Block 8 |
| **Opportunity Radar** | **Block 5** | Ranked hackathons & internships with AI gap analysis and 1-click 5-day prep sprints |
| **Class 10 → First Job Live Demo** | **End-to-End** | 1-click guided 4-stage evaluator tour stepping through Class 10 → B.Tech CSE → Project Studio → Final Year Offer |

## Project Structure

```text
/
├── index.html                  # CSP & referrer security headers + fonts
├── server.ts                   # Express server bootstrap (Vite dev / static prod)
├── server/
│   ├── config.ts               # Server constants, limits, rate-limit & safe errors
│   ├── security.ts             # Sliding-window rate limiter, validation & prompt guards
│   └── routes.ts               # /api/health, /api/agent, /api/generate-profile
├── src/
│   ├── components/             # Modular React UI components + ErrorBoundary
│   ├── constants/              # Centralized named configuration constants
│   ├── data/                   # Preset profiles (Abhilash Reddy default) & tracks
│   ├── hooks/                  # useOnlineStatus, useToast, useDebounce
│   ├── services/               # Cached, timeout- & abort-safe HTTP API client
│   ├── types/                  # Strict TypeScript domain interfaces
│   └── utils/                  # Sanitization, storage validation, readiness & cache
└── tests/                      # Vitest + React Testing Library automated suite
```

## Security, Performance & Accessibility

- **Security**: Content Security Policy (CSP) meta headers, Express security headers, per-IP sliding-window rate limiting, client & server prompt-injection filtering, strict Gemini JSON schema validation, safe React `ErrorBoundary`, and prototype-safe `localStorage` deserialization.
- **Efficiency**: `sessionStorage` AI response caching with TTL expiration (with Incognito memory fallback), debounced search/skill inputs, `AbortController` cancellation for stale requests, and `React.memo`/`useMemo`/`useCallback`.
- **Accessibility (WCAG AA)**: Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`), skip-to-content link, full arrow-key/`Home`/`End` tab navigation, high-contrast `:focus-visible` rings, and `prefers-reduced-motion` support.

## Quick Start & Commands

1. Copy `.env.example` to `.env` (optional—Smart Demo Mode works immediately without a key):
   ```bash
   cp .env.example .env
   ```
2. Install dependencies & run development server:
   ```bash
   npm install
   npm run dev
   ```
3. Run automated tests, strict TypeScript check, and production build:
   ```bash
   npm test
   npm run lint
   npm run build
   ```
