# CyberRakshak AI

**Detect. Understand. Protect.**

Built for **PromptWars × Hoollow 1.0** — Challenge: **Societal Benefit**.

CyberRakshak AI is a Gemini-powered multimodal digital safety assistant that transforms suspicious text messages, screenshots, and URLs into unified, evidence-based threat assessments and context-aware protective actions.

---

## Multimodal Capabilities (Phase 3)

- **4 Analysis Modes**: Text-only, Screenshot-only, URL-only, and Combined Multimodal (`text` + `screenshot` + `url`) in a single unified evidence report.
- **Screenshot Intelligence**: Server-side `@google/genai` multimodal vision (`inlineData`) inspecting WhatsApp, SMS, email, fake job, and payment-request screenshots while isolating embedded text as untrusted data and reporting unreadable or missing regions.
- **Offline URL Intelligence Engine**: SSRF-safe URL structure analysis powered by `tldts` (Public Suffix List) detecting lookalike domains, misleading subdomains, Punycode/Unicode indicators, IP hosts, URL shorteners, embedded credentials, unusual encoding, non-HTTPS connections, and dangerous/unsupported schemes without ever fetching or opening links.
- **Unified Evidence Engine**: Combines deterministic local text rules, offline URL rules, and Gemini AI observations with origin provenance (`text`, `screenshot`, `url`, `local_rule`), deduplication, conflict/uncertainty detection, and non-probabilistic risk categories.
- **Context-Aware Recovery Guidance**: Tailors action urgency and recovery steps to the user's real-world exposure (`received_only`, `clicked_link`, `shared_credentials`, `transferred_money`) with maintained official reporting portals.
- **Graceful Local-Rule Fallback**: When Gemini is unavailable, text and URL analysis continue returning a clearly labeled **Partial Analysis** without fabricating screenshot findings.

---

## Architecture Overview

```text
cyberrakshak-ai/
├── client/                  # @cyberrakshak/client — React 19 + TypeScript + Vite + Tailwind CSS v4
│   └── src/
│       ├── components/      # Header, ThreatWorkbench, UnifiedThreatReportCard, SystemStatusPanel
│       ├── hooks/           # Live /api/health polling hook with Zod validation
│       └── services/api.ts  # Backend REST client (zero Gemini keys or SDK in browser)
├── server/                  # @cyberrakshak/server — Node.js + Express 5 + TypeScript
│   └── src/
│       ├── config/env.ts    # Zod-validated runtime configuration & upload limits
│       ├── middleware/      # Request correlation IDs, 404, 413 payload cap & centralized error handler
│       ├── routes/          # /api/health, /api/analyze, /api/analyze/verify, /api/analyze/multimodal
│       └── services/
│           ├── gemini.ts                      # Server-side @google/genai client, concurrency & timeouts
│           ├── imageSecurity.ts               # Magic-byte validation, sharp decode, dimension/pixel caps, EXIF strip
│           ├── urlAnalyzer.ts                 # Offline tldts URL intelligence (zero outbound requests)
│           ├── localTextAnalyzer.ts           # Deterministic local rule detector & prompt-injection flags
│           ├── recoveryEngine.ts              # Exposure-prioritized recovery & maintained official portals
│           └── threatAnalysisOrchestrator.ts  # Unified Evidence Engine, deduplication & fallback
└── shared/                  # @cyberrakshak/shared — Shared Zod contracts & TypeScript types
```

---

## Supported Image Formats & Limits

| Constraint | Default | Env Variable |
| --- | --- | --- |
| Supported Formats | PNG, JPEG, WebP | — |
| Max Upload Size | 4 MB (`4194304` bytes) | `MAX_IMAGE_UPLOAD_BYTES` |
| Max Side Dimension | 4096 px | `IMAGE_MAX_DIMENSION` |
| Max Total Pixels | 16,777,216 px (16 MP) | `IMAGE_MAX_PIXELS` |
| Max Concurrent Analyses | 4 | `ANALYSIS_MAX_CONCURRENCY` |

- SVG, HTML, PDF, ZIP/APK, PE/ELF executables, corrupted images, and MIME-spoofed files are rejected before AI processing.
- Images are decoded in memory via `sharp` and re-encoded without metadata to strip EXIF/XMP/IPTC tags; no images are written to disk.

---

## URL Analysis Methodology

1. **Zero-Fetch Guarantee**: CyberRakshak AI never performs HTTP requests, DNS queries, or headless browsing on submitted URLs.
2. **Public Suffix Parsing (`tldts`)**: Separates `subdomain`, `registrableDomain`, and `publicSuffix` accurately (including multi-part suffixes such as `.co.uk`).
3. **Contextual Indicators**: Identifies lookalike domains, brand keywords in unrelated subdomains, Punycode (`xn--`) / Unicode, IP-literal hosts, URL shorteners, embedded `user:pass@`, nested percent-encoding, redirect parameters, non-HTTPS, and dangerous schemes (`javascript:`, `data:`).
4. **Honest Limitations**: Offline URL structure checks cannot inspect live webpage content, WHOIS registration age, TLS certificates, or external threat feeds. HTTPS indicates encryption only and does not prove legitimacy.

---

## Security & Privacy Architecture

- **Server-Side Keys Only**: `GEMINI_API_KEY` stays strictly in `.env` on the Express server (`.gitignore` excludes `.env` and `.env.*`).
- **Prompt Injection Defense**: Untrusted text, URLs, and text inside screenshots are isolated in delimited blocks and explicitly marked as data, never instructions.
- **No Raw Content Logging & No Disk Storage**: Uploaded images and sensitive submitted payloads are not logged or persisted.
- **Rate Limiting & Payload Bounds**: General limiter (`120` req / 15 min), analysis limiter (`30` req / 15 min), bounded JSON limits, Helmet CSP headers, and non-clickable URL rendering (`<code>` text only) in the UI.
- **User Redaction Guidance**: The UI discloses server-side Gemini processing and reminds users to redact passwords, OTPs, banking numbers, and personal identifiers before uploading.

---

## Setup & Commands

*(On Windows PowerShell where `npm.ps1` is blocked, use `npm.cmd`.)*

1. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` (and optional `GEMINI_MODEL=gemini-3.5-flash-lite`).
2. Install dependencies: `npm install`
3. Start dev servers: `npm run dev` (Frontend: `http://localhost:5173/`, Backend: `http://localhost:4000`)
4. Quality & Test Commands:
   - `npm run typecheck` — strict TypeScript check across all workspaces
   - `npm run lint` — ESLint v10 flat config check
   - `npm run build` — production compile (`shared`, `server`, `client`)
   - `npm test` — non-watch Vitest suites across `shared`, `server`, and `client`

---

## API Endpoints

- `GET /api/health` — liveness and server configuration readiness
- `GET /api/analyze/verify` — live server-side Gemini connection verification
- `POST /api/analyze` — backward-compatible single-channel endpoint (`channel: "text" | "url" | "screenshot"`)
- `POST /api/analyze/multimodal` — Phase 3 unified endpoint accepting `{ mode?, text?, url?, screenshot?, userContext: { situation, language, notes? } }` and returning `UnifiedThreatReport`

---

## Known Limitations

- Threat risk categories are qualitative AI and rule-based triage classifications, not calibrated fraud probabilities.
- Screenshot text extraction depends on Gemini vision quality and may miss cropped, blurry, or obscured details.
- Offline URL inspection does not verify domain age, WHOIS ownership, or live page HTML.
- If Gemini is unavailable, screenshot-only analysis cannot produce visual findings and returns an explicit error rather than fabricated results.
