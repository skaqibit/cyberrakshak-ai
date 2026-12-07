# CyberRakshak AI

**Detect. Understand. Protect.**

Built for **PromptWars × Hoollow 1.0** — Challenge: **Societal Benefit**.

CyberRakshak AI is a Gemini-powered multimodal digital safety assistant that turns suspicious text messages, screenshots, and URLs into unified, evidence-based threat assessments and immediate, exposure-prioritized protective actions in **English**, **Hindi (हिन्दी)**, and **Bengali (বাংলা)**—including mixed-language **Hinglish** and **Banglish** scams.

---

## Live Deployments & Repository

- **Live Web App (Vercel)**: https://cyberrakshak-ai-omega.vercel.app
- **Live Web App (GitHub Pages)**: https://skaqibit.github.io/cyberrakshak-ai/
- **Backend Health Endpoint (Vercel Express API)**: https://cyberrakshak-api.vercel.app/api/health
- **GitHub Repository**: https://github.com/skaqibit/cyberrakshak-ai

---

## Societal Benefit Challenge, Problem Statement & Solution

### Problem Statement

Everyday citizens across India and globally face an escalating wave of digital deception—UPI collect-request traps, fake KYC/bank suspension alerts, impersonated courier/customs notices, and task-scam job offers. Victims frequently encounter mixed-language messages (**English**, **Hindi**, **Bengali**, **Hinglish**, and **Banglish**), struggle to distinguish authentic security alerts from subtle domain/screenshot spoofing, and lose critical time during the **Golden Hour** immediately after clicking a link, sharing credentials/OTPs, or sending money.

### Solution

CyberRakshak AI provides calm, accessible harm-reduction triage without fearmongering, fake fraud percentages, or unsafe link fetching:

- **Detect**: Combines deterministic local EN/HI/BN/Hinglish/Banglish rules, offline `tldts` URL structural inspection, image security sanitization, and server-side **Gemini** multimodal reasoning.
- **Understand**: Explains why content looks suspicious in plain English, Hindi, or Bengali while separating objective **Verified Facts** from suspicious indicators and missing/unreadable context.
- **Protect**: Delivers immediate, exposure-prioritized steps across four situations (`received_only`, `clicked_link`, `shared_credentials`, `transferred_money`), keeping official Indian (`1930`, `cybercrime.gov.in`, `sancharsaathi.gov.in`, `sachet.rbi.org.in`) and international reporting portals immediately accessible—even offline from Gemini.

---

## Core Capabilities

- **Multimodal Analysis (4 Modes)**: Supports **Text-only**, **Screenshot-only**, **URL-only**, and **Combined Multimodal** (`text` + `screenshot` + `url`) in a single unified `UnifiedThreatReport`.
- **Screenshot Intelligence & Upload Hardening**: Magic-byte verification, MIME-spoofing detection, dimension/pixel caps, and in-memory `sharp` EXIF/XMP/IPTC metadata stripping before server-side Gemini Vision (`inlineData`) analysis.
- **SSRF-Safe Offline URL Inspection**: Static domain, subdomain, TLD/Public Suffix List (`tldts`), Punycode/Unicode, IP-host, shortener, embedded credential, control-character obfuscation, and non-HTTPS inspection with zero outbound HTTP/DNS fetches. Distinguishes RFC 2606/6761 reserved domains and ordinary login paths from phishing proof.
- **Unified Evidence Engine**: Aggregates deterministic local rules, offline URL rules, and Gemini observations with origin provenance (`text`, `screenshot`, `url`, `local_rule`), Unicode-safe deduplication, conflict detection, and a deterministic safety floor.
- **Multilingual Accessibility (EN / HI / BN + Hinglish / Banglish)**: Full UI, deterministic recovery actions, risk categories, warnings, and Gemini explanations localized in English (`en`), Hindi (`hi`), and Bengali (`bn`), with dynamic `<html lang>` switching, `:lang(hi)` / `:lang(bn)` letter-spacing/line-height typography safeguards, WAI-ARIA keyboard navigation (`tablist` / `radiogroup`), visible focus indicators, and `prefers-reduced-motion` support.
- **Standalone & Post-Scan Emergency Recovery Assistant**: Works directly from the top navigation CTA without uploading evidence or needing Gemini connectivity, preserving verified helpline numbers and official portals intact across all languages.

---

## Gemini Integration & Prompt Security

- **Server-Side Exclusivity**: All `@google/genai` calls execute strictly on the Express backend using `GEMINI_API_KEY` (`gemini-3.5-flash-lite` default). Neither the Vite browser bundle nor GitHub Actions has access to the key.
- **Structured Outputs & Bounded Execution**: Enforces Zod-validated JSON schemas (`responseSchema` + server validation), bounded concurrency (`ANALYSIS_MAX_CONCURRENCY`), and automatic short retries on transient Gemini `5xx` demand spikes.
- **Nonce Boundary Fencing**: Isolates untrusted user text, URLs, context notes, and screenshot-embedded instructions inside per-request randomized nonce fences (`--- BEGIN UNTRUSTED ... [nonce] ---`) so prompt injection attempts inside scam messages cannot override safety instructions.
- **Graceful Fallback**: When Gemini is unavailable or unconfigured, text and URL analyses fall back cleanly to deterministic local rules labeled **Partial Analysis (Fallback)** while keeping standalone Emergency Recovery 100% operational.

---

## Architecture Overview

```text
cyberrakshak-ai/
├── .github/workflows/       # deploy-pages.yml (GitHub Actions Pages build from main, no gh-pages branch)
├── client/                  # @cyberrakshak/client — React 19 + TypeScript + Vite + Tailwind CSS v4
│   └── src/
│       ├── components/      # Header, ThreatWorkbench, UnifiedThreatReportCard (+ report/ subcomponents), EmergencyRecoveryAssistant, RecoveryActionsList, SystemStatusPanel
│       ├── context/         # LanguageContext & languageStore (EN / HI / BN state + <html lang> sync)
│       ├── hooks/           # Live /api/health polling hook with AbortController & Zod validation
│       ├── i18n/            # Modular EN / HI / BN UI dictionaries (types.ts, en.ts, hi.ts, bn.ts) re-exported via translations.ts
│       ├── services/api.ts  # Backend REST client targeting VITE_API_BASE_URL (zero AI keys in browser)
│       └── utils/           # Shared keyboard roving-focus helper (keyboardNavigation.ts)
├── server/                  # @cyberrakshak/server — Node.js + Express 5 + TypeScript (Vercel Express entrypoint: src/app.ts)
│   └── src/
│       ├── app.ts           # Express app factory (createApp), Helmet CSP/CORP, CORS, rate limiters & Vercel default export
│       ├── index.ts         # Local HTTP listener (skipped when VERCEL=1) re-exporting singleton app
│       ├── config/env.ts    # Zod env validation, normalized CORS origins & local dotenv loader
│       ├── middleware/      # Request correlation IDs, 404, 413 payload cap & redacted error handler
│       ├── routes/          # /api/health, /api/analyze, /api/analyze/verify, /api/analyze/multimodal, /api/analyze/recovery
│       └── services/
│           ├── gemini.ts                      # Server-side @google/genai client, concurrency, nonce fencing & retries
│           ├── imageSecurity.ts               # Magic-byte validation, sharp decode, dimension/pixel caps, EXIF strip
│           ├── urlAnalyzer.ts                 # Offline tldts URL intelligence (zero outbound requests)
│           ├── localTextAnalyzer.ts           # Deterministic EN/HI/BN/Hinglish rule detector & prompt-injection flags
│           ├── recoveryEngine.ts              # Exposure-prioritized localized recovery & maintained official portals
│           └── threatAnalysisOrchestrator.ts  # Unified Evidence Engine, Unicode deduplication & fallback
└── shared/                  # @cyberrakshak/shared — Shared Zod contracts, types & localized descriptors
```

---

## Supported Image Formats & Limits

| Constraint | Default | Env Variable |
| --- | --- | --- |
| Supported Formats | PNG, JPEG, WebP | — |
| Max Upload Size | 3 MB (`3145728` bytes, base64-safe under Vercel's 4.5 MB limit) | `MAX_IMAGE_UPLOAD_BYTES` |
| Max Side Dimension | 4096 px | `IMAGE_MAX_DIMENSION` |
| Max Total Pixels | 16,777,216 px (16 MP) | `IMAGE_MAX_PIXELS` |
| Max Concurrent Analyses | 4 | `ANALYSIS_MAX_CONCURRENCY` |

- SVG, HTML, PDF, ZIP/APK, PE/ELF executables, corrupted images, and MIME-spoofed files are rejected before AI processing across both `/api/analyze` and `/api/analyze/multimodal`.
- Images are decoded in memory via `sharp` and re-encoded without metadata to strip EXIF/XMP/IPTC tags; no images are written to disk.

---

## Security & Privacy Protections

- **Server-Side Keys Only**: `GEMINI_API_KEY` stays strictly on the Express backend (`.gitignore` excludes `.env` and `.env.*`, while `.env.example` contains only placeholders).
- **Prompt Injection Defense**: Untrusted text, URLs, and context notes are isolated inside per-request randomized nonce fences, and screenshot text is treated strictly as untrusted data.
- **No Raw Content Logging & No Disk Storage**: Uploaded images and submitted payloads are not written to disk or logged, and non-production error logs redact credential patterns.
- **Rate Limiting, CORS & CSP**: General rate limiter (`120` req / 15 min, including `/api/analyze/recovery`), stricter AI analysis limiter (`30` req / 15 min on `/api/analyze`, `/api/analyze/multimodal`, `/api/analyze/verify`), bounded JSON payload limits, normalized `CORS_ORIGIN` allowlist (`parseCorsOrigins`), and Helmet security headers (`contentSecurityPolicy` with `objectSrc: 'none'` and `frameAncestors: 'none'`, `crossOriginResourcePolicy: { policy: 'same-site' }`, `x-powered-by` disabled).

---

## Setup & Commands

- **Prerequisites**: Node.js `^22.22.2` (22 LTS) or `^24.15.0` (24 LTS) (or `>=26.0.0`), npm, and a server-side Gemini API key (optional for deterministic/recovery fallback mode).
- *(On Windows PowerShell where `npm.ps1` is blocked by execution policy, use `npm.cmd`.)*

1. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` (and optional `GEMINI_MODEL=gemini-3.5-flash-lite`, `PORT=4000`, `CORS_ORIGIN=http://localhost:5173`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development servers:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173/` (proxies `/api` to backend)
   - Backend API: `http://localhost:4000`
4. Production build & server start:
   ```bash
   npm run build
   npm start
   ```
   *(Serve `client/dist` via static hosting or Vite preview (`npm run preview --workspace=@cyberrakshak/client`), setting `VITE_API_BASE_URL` if hosted on a separate origin included in `CORS_ORIGIN`.)*
5. Quality & Test Commands:
   - `npm run typecheck` — strict TypeScript check across `shared`, `server`, and `client`
   - `npm run lint` — ESLint v10 flat config check
   - `npm run build` — production compile (`shared`, `server`, `client`)
   - `npm test` — non-watch Vitest suites across `shared`, `server`, and `client` (`93` tests across `15` test files: `7` shared, `65` server, `21` client; all Gemini calls are mocked so no live API quota is consumed)
   - `npm audit` — dependency vulnerability audit

---

## Deployment (Vercel Express API, Vercel Frontend & GitHub Pages)

1. **Vercel Express Backend (`@cyberrakshak/server` — https://cyberrakshak-api.vercel.app)**
   - **Root Directory**: `server`
   - **Framework Preset**: `Express`
   - **Install Command**: `cd .. && npm ci`
   - **Build Command**: `cd .. && npm run build --workspace=@cyberrakshak/shared`
   - **Output Directory**: Default
   - **Environment Variables**:
     - `GEMINI_API_KEY` (server-side only; never exposed to clients)
     - `CORS_ORIGIN` (`https://cyberrakshak-ai-omega.vercel.app,https://skaqibit.github.io`)
     - Optional `GEMINI_MODEL` (defaults to `gemini-3.5-flash-lite`)
2. **Vercel React Frontend (`@cyberrakshak/client` — https://cyberrakshak-ai-omega.vercel.app)**
   - **Root Directory**: `client`
   - **Framework Preset**: `Vite`
   - **Install Command**: `cd .. && npm ci`
   - **Build Command**: `cd .. && npm run build --workspace=@cyberrakshak/shared && npm run build --workspace=@cyberrakshak/client`
   - **Output Directory**: `dist`
   - **Environment Variables**: `VITE_API_BASE_URL=https://cyberrakshak-api.vercel.app`
3. **GitHub Pages Frontend via GitHub Actions (`.github/workflows/deploy-pages.yml` — https://skaqibit.github.io/cyberrakshak-ai/)**
   - Deploys `client/dist` directly from the `main` branch via `actions/upload-pages-artifact` and `actions/deploy-pages` (maintaining only `main` without creating a `gh-pages` branch).
   - **Settings → Pages → Build and deployment → Source**: `GitHub Actions`.
   - **Repository Action Variable**: `VITE_API_BASE_URL=https://cyberrakshak-api.vercel.app`.

---

## API Endpoints

- `GET /api/health` — liveness and server configuration readiness (succeeds with HTTP `200` even when `GEMINI_API_KEY` is unset)
- `GET /api/analyze/verify` — live server-side Gemini connection verification
- `POST /api/analyze` — backward-compatible single-channel endpoint (`channel: "text" | "url" | "screenshot"`)
- `POST /api/analyze/multimodal` — unified endpoint accepting `{ mode?, text?, url?, screenshot?, userContext: { situation, language, notes? } }` and returning `UnifiedThreatReport` (preserving compatibility fields `suspiciousIndicators`, `verifiedFacts`, and optional `requestId`; `url` allows raw/dangerous schemes for static triage)
- `POST /api/analyze/recovery` — standalone deterministic emergency recovery endpoint accepting `{ situation, language? }` and returning prioritized localized actions without requiring evidence uploads

---

## Assumptions & Known Limitations

1. **Deterministic Safety Floor & Honest Triage**: Threat risk categories (`Low Observed Risk`, `Moderate`, `High`, `Critical`) are qualitative AI and rule-based triage classifications, not calibrated fraud probabilities, and **low observed risk never guarantees safety**. If local rules or offline URL inspection flag a higher severity than Gemini, `threatAnalysisOrchestrator.ts` raises the final risk category and adds an explicit conflict note.
2. **No Guarantee of Financial Recovery**: Deterministic Golden Hour steps accelerate institutional reporting (`1930`, `cybercrime.gov.in`, bank freeze workflows), **but cannot guarantee fund recovery or prevent all harm**.
3. **User Redaction Responsibility**: Citizens are reminded before upload to redact passwords, OTPs, card/bank numbers, and personal IDs because screenshot/text AI analysis runs through Google's Gemini API on the server.
4. **Static URL & Vision Boundaries**: Offline URL inspection never verifies domain age, WHOIS ownership, or live page HTML; screenshot extraction depends on image clarity and may miss cropped, blurry, or obscured regions (`unreadableOrMissing`).
5. **Fallback & Serverless Constraints**:
   - If Gemini is unavailable, screenshot-only analysis cannot produce visual findings and returns an explicit error rather than fabricated results, while text/URL inputs fall back to deterministic rules and standalone Emergency Recovery remains available.
   - Default screenshot uploads are capped at **3 MB** (`~4.2 MB` base64 JSON) to stay reliably under Vercel Functions' `4.5 MB` HTTP request body limit.
   - Express rate limiters use in-memory stores (`express-rate-limit` default `MemoryStore`), which enforce limits per warm serverless instance rather than globally across cold starts.
   - Full deterministic UI and recovery localization covers English (`en`), Hindi (`hi`), and Bengali (`bn`); additional API language codes (`ta`, `te`, `mr`, `es`) pass through to Gemini while falling back to English for deterministic UI labels.
