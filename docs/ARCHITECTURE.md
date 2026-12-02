# Architecture

React + Vite client, modular Express API, MongoDB/Mongoose persistence and optional local Ollama. Backend routes are split by authentication, profile, jobs, applications, dashboard and AI. Mongoose models define account, profile, job and application records.

All personal records are scoped to the authenticated account. A job is unverified by default. Duplicate detection normalizes company, title and application/source URL. The current match score is simple exact skill overlap, not an AI assessment.

Ollama is called on localhost. AI output is untrusted and requires human review. No mail-sending endpoint exists.

Deferred: automated company research, recruiter contact discovery, Gmail OAuth and sending, scheduler and reply processing. Job discovery currently uses one public Remotive adapter for remote software listings.

## Resume storage and extraction

Authenticated PDF uploads are accepted in memory with a 5 MB limit, checked for PDF signature, parsed with the lightweight `pdf-parse` library (up to 50 pages), then written to a non-public `server/uploads/resumes` directory under a random UUID filename. MongoDB stores owner-scoped metadata and extracted text. Files are not served through Express static routes. The API returns only user-owned records and never returns the storage filename. Extraction detects a limited set of common skills, one email and one phone candidate; these are suggestions, not verified facts. Profile changes require an explicit per-field approval request. Scanned/image-only PDFs are unsupported because OCR would add significant dependencies and resource cost.


## Company research records

The Company model stores user-entered company facts with source URLs and timestamps. The API validates URLs as HTTP(S), limits field sizes and scopes reads/updates/deletes to the authenticated owner. The UI intentionally labels records as source-added rather than verified: source links are provenance, not independent fact verification. No external search provider or scraper is required for this manual-first workflow.


## Master branch workspace

The `/master` page presents the feature delivery register and intentionally distinguishes shipped, basic and pending modules. `.example.env` files contain current runtime settings and clearly reserved variables for future integrations; reserved values are not consumed until those modules are implemented. See `docs/GUIDE.md` for credential acquisition and safe local setup.


## Explainable job matching

`GET /api/jobs/matches` calculates a per-user ranking over saved opportunities using the candidate's configured profile. It compares exact normalized required skills (60% weight), preferred role/title overlap (20%) and preferred location overlap (15%). Weights are normalized over only the dimensions the candidate has configured, and the response includes matched/missing skills plus factor-level evidence. This is a transparent heuristic, not an AI or hiring prediction. The calculation is performed on demand and does not overwrite job records.

## Automated job discovery

The authenticated /api/discovery route calls a server-side Remotive adapter. It caches the provider response in process memory for six hours (no Redis or background worker), filters locally against the candidate's preferred roles and user-entered location, and returns source-linked listings. Remotive asks API consumers to attribute and link each listing and recommends no more than four fetches per day; the cache honors that guidance. Remotive listings may be delayed by 24 hours. The adapter stores only a selected listing after explicit user action, records provider ID/source URL, prevents duplicate imports per account and keeps verification status unverified. The feed is remote software roles only, not a comprehensive India-specific feed. The backend requires outbound internet access for the first uncached search.
