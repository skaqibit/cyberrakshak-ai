# CyberRakshak AI

**Detect. Understand. Protect.**

Built for **PromptWars × Hoollow 1.0** — Challenge: **Societal Benefit**.

CyberRakshak AI is a Gemini-powered multimodal digital safety assistant that turns suspicious text messages, screenshots, and URLs into unified, evidence-based threat assessments and immediate, exposure-prioritized protective actions in **English**, **Hindi (हिन्दी)**, and **Bengali (বাংলা)**—including mixed-language **Hinglish** and **Banglish** scams.

---

## Challenge & Societal Benefit Alignment

Online payment scams (UPI collect traps, fake cashback), fake KYC/bank suspension alerts, impersonated government/courier notices, and task-scam job offers disproportionately impact everyday citizens across languages. CyberRakshak AI focuses on practical harm reduction:

- **Multilingual Accessibility**: Full interface, deterministic recovery guidance, emergency warnings, risk categories, and Gemini explanations in **English**, **Hindi (हिन्दी)**, and **Bengali (বাংলা)**, with local rule and AI analysis supporting **Hinglish** and **Banglish** messages.
- **Immediate Action Without Requiring a Scan**: Citizens already facing a scam can use the standalone **Emergency Recovery Assistant** immediately—even without uploading evidence or when Gemini is unavailable—to receive Golden Hour steps with official Indian (`1930`, `cybercrime.gov.in`, `sancharsaathi.gov.in`, `sachet.rbi.org.in`) and international reporting portals.
- **Calm, Honest Triage**: Separates objective **Verified Facts** from suspicious cues and explicitly states limitations instead of fabricating fraud probabilities or guaranteeing recovery.

---

## Core Capabilities

- **4 Analysis Modes**: Text-only, Screenshot-only, URL-only, and Combined Multimodal (`text` + `screenshot` + `url`) in a single unified `UnifiedThreatReport`.
- **Screenshot Intelligence**: Server-side `@google/genai` multimodal vision (`inlineData`) inspecting WhatsApp, SMS, email, fake job, and payment-request screenshots while isolating embedded text as untrusted data and listing unreadable/cropped regions in `unreadableOrMissing`.
- **Offline URL Intelligence Engine**: SSRF-safe URL structure analysis powered by `tldts` (Public Suffix List) detecting lookalike domains, misleading subdomains, Punycode/Unicode indicators, IP hosts, URL shorteners, embedded credentials, unusual encoding, non-HTTPS connections, and dangerous/unsupported schemes (including control-character obfuscated schemes) without ever fetching or opening links. Also distinguishes RFC 2606/6761 reserved domains and ordinary login paths from phishing proof.
- **Unified Evidence Engine**: Combines deterministic local text rules (English, Hindi, Bengali, Hinglish/Banglish), offline URL rules, and Gemini AI observations with origin provenance (`text`, `screenshot`, `url`, `local_rule`), Unicode-safe deduplication, conflict/uncertainty detection, and non-probabilistic risk categories.
- **Standalone & Context-Aware Emergency Recovery Assistant**: Tailors urgency and deterministic protective steps to four situations (`received_only`, `clicked_link`, `shared_credentials`, `transferred_money`) across English, Hindi, and Bengali.
- **Accessible Dark Navy & Cyan UI**: Dynamic `<html lang>` switching, Indic font fallbacks and `:lang(hi)`/`:lang(bn)` typography safeguards, WAI-ARIA `tablist` and `radiogroup` keyboard navigation, visible dropzone focus indicators, `prefers-reduced-motion` support, responsive mobile/desktop layout, and collapsible system diagnostics.
- **Graceful Local-Rule Fallback & Transient Retry**: Automatically retries transient Gemini `5xx` high-demand spikes briefly; when Gemini remains unavailable, text and URL inputs fall back to a clearly labeled **Partial Analysis (Fallback)** without fabricating screenshot findings.

---

## Architecture Overview

```text
cyberrakshak-ai/
├── client/                  # @cyberrakshak/client — React 19 + TypeScript + Vite + Tailwind CSS v4
│   └── src/
│       ├── components/      # Header, ThreatWorkbench, UnifiedThreatReportCard, EmergencyRecoveryAssistant, RecoveryActionsList, SystemStatusPanel
│       ├── context/         # LanguageContext & languageStore (EN / HI / BN state + <html lang> sync)
│       ├── hooks/           # Live /api/health check hook with Zod validation
│       ├── i18n/            # Full English, Hindi, and Bengali UI translation dictionary
│       └── services/api.ts  # Backend REST client (zero Gemini keys or SDK in browser)
├── server/                  # @cyberrakshak/server — Node.js + Express 5 + TypeScript
│   └── src/
│       ├── config/env.ts    # Zod-validated runtime configuration & upload limits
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

## Approach & Key Assumptions

1. **Deterministic Safety Floor**: If local rules or offline URL inspection flag a higher severity than the AI rating, `threatAnalysisOrchestrator.ts` elevates the overall risk category and adds an explicit conflict note.
2. **User Redaction Responsibility**: Citizens are reminded before upload to redact passwords, OTPs, card/bank numbers, and personal IDs because Gemini processing occurs via Google's server-side API.
3. **Static Link Safety**: The backend never performs HTTP/DNS lookups against user-submitted links, and the UI renders inspected and screenshot-extracted URLs strictly inside non-clickable `<code>` blocks.
4. **Supported Runtime Targets**: Package dependencies (`@google/genai`, `vitest`, `jsdom`) target **Node.js 22 LTS (`>=22.22.2`)** or **Node.js 24 LTS (`>=24.15.0`)** (and newer).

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

- **Server-Side Keys Only**: `GEMINI_API_KEY` stays strictly in `.env` on the Express server (`.gitignore` excludes `.env` and `.env.*`, while `.env.example` holds only placeholders).
- **Prompt Injection Defense**: Untrusted text, URLs, and context notes are isolated inside per-request randomized nonce boundaries (`--- BEGIN UNTRUSTED ... [nonce] ---`), and screenshot text is treated strictly as untrusted data.
- **No Raw Content Logging & No Disk Storage**: Uploaded images and submitted payloads are not persisted to disk or logged, and non-production error logs redact accidental credential patterns.
- **Rate Limiting, CORS & CSP**: General rate limiter (`120` req / 15 min, including `/api/analyze/recovery`), stricter AI analysis limiter (`30` req / 15 min on `/api/analyze`, `/api/analyze/multimodal`, `/api/analyze/verify`), bounded JSON payload limits, explicit `CORS_ORIGIN` allowlist, and Helmet CSP headers (`objectSrc: 'none'`, `frameAncestors: 'none'`).

---

## Setup & Commands

- **Prerequisites**: Node.js `^22.22.2` (22 LTS) or `^24.15.0` (24 LTS), npm, and a server-side Gemini API key (optional for deterministic/recovery fallback mode).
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
   - `npm test` — non-watch Vitest suites across `shared`, `server`, and `client`
   - `npm audit` — dependency vulnerability audit

---

## Deployment (Vercel Express API, Vercel Frontend & GitHub Pages)

1. **Vercel Express Backend (`@cyberrakshak/server`)**
   - **Root Directory**: `server`
   - **Framework Preset**: `Express`
   - **Install Command**: `cd .. && npm ci`
   - **Build Command**: `cd .. && npm run build --workspace=@cyberrakshak/shared`
   - **Output Directory**: Default
   - **Environment Variables**:
     - `GEMINI_API_KEY` (server-side only; never exposed to clients)
     - `CORS_ORIGIN` (comma-separated frontend origins, e.g. `https://your-frontend.vercel.app,https://skaqibit.github.io`)
     - Optional `GEMINI_MODEL` (defaults to `gemini-3.5-flash-lite`)
2. **Vercel React Frontend (`@cyberrakshak/client`)**
   - **Root Directory**: `client`
   - **Framework Preset**: `Vite`
   - **Install Command**: `cd .. && npm ci`
   - **Build Command**: `cd .. && npm run build --workspace=@cyberrakshak/shared && npm run build --workspace=@cyberrakshak/client`
   - **Output Directory**: `dist`
   - **Environment Variables**: `VITE_API_BASE_URL` (deployed Vercel Express backend URL, e.g. `https://your-api.vercel.app`)
3. **GitHub Pages Frontend via GitHub Actions (`.github/workflows/deploy-pages.yml`)**
   - Deploys `client/dist` directly from the `main` branch via `actions/upload-pages-artifact` and `actions/deploy-pages` (no `gh-pages` branch is created).
   - Enable **Settings → Pages → Build and deployment → Source: GitHub Actions**.
   - Add repository variable `VITE_API_BASE_URL` under **Settings → Secrets and variables → Actions → Variables** pointing to the deployed Vercel Express backend URL, and add `https://skaqibit.github.io` to `CORS_ORIGIN` on the backend.

---

## API Endpoints

- `GET /api/health` — liveness and server configuration readiness
- `GET /api/analyze/verify` — live server-side Gemini connection verification
- `POST /api/analyze` — backward-compatible single-channel endpoint (`channel: "text" | "url" | "screenshot"`)
- `POST /api/analyze/multimodal` — unified endpoint accepting `{ mode?, text?, url?, screenshot?, userContext: { situation, language, notes? } }` and returning `UnifiedThreatReport`
- `POST /api/analyze/recovery` — standalone deterministic emergency recovery endpoint accepting `{ situation, language? }` and returning prioritized localized actions without requiring evidence uploads

---

## Known Limitations

- Threat risk categories (`Low Observed Risk`, `Moderate`, `High`, `Critical`) are qualitative AI and rule-based triage classifications, not calibrated fraud probabilities, and **low observed risk never guarantees safety**.
- Deterministic recovery steps accelerate institutional reporting, **but cannot guarantee financial recovery or prevent all harm**.
- Screenshot text extraction depends on Gemini vision quality and may miss cropped, blurry, or obscured details.
- Offline URL inspection does not verify domain age, WHOIS ownership, or live page HTML.
- If Gemini is unavailable, screenshot-only analysis cannot produce visual findings and returns an explicit error rather than fabricated results.
- Full deterministic UI and recovery localization covers English (`en`), Hindi (`hi`), and Bengali (`bn`); additional API language codes (`ta`, `te`, `mr`, `es`) fall back to English for deterministic labels while passing the requested language to Gemini.
