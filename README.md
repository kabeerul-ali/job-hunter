# Job Hunter

Local-first MERN career research and application workspace.

## Included features
- Account registration and login (bcrypt password hashing and signed JWTs).
- Account-scoped candidate profile.
- Private PDF resume upload, text extraction, review and explicit profile-field approval.
- Company research notebook with source links and owner-scoped CRUD (manual-first; no facts are fabricated).
- Manually sourced job library, duplicate detection and transparent skill overlap.
- Application tracker with controlled status transitions and history.
- Optional local Ollama email draft generation using profile facts.
- Dashboard metrics backed by the user's own MongoDB records.

## Safety
No job vacancies are seeded or represented as real research. Jobs default to unverified and are manually entered with source URLs. Recruiter contacts are not guessed. AI output is an editable draft only. Gmail OAuth and sending are not implemented, so this application cannot send mail automatically or otherwise.

## Requirements
Node.js 20+, npm, MongoDB Community Server (or a MongoDB URI). Ollama with `llama3.2:1b` is optional.

## Quick start (PowerShell)
```powershell
Copy-Item server/.example.env server/.env
Copy-Item client/.example.env client/.env
notepad server/.env
npm install
npm --prefix server install
npm --prefix client install
npm run dev
```
Set a strong private JWT_SECRET and confirm MONGODB_URI in server/.env. Open http://localhost:5173. Do not commit real environment files.

## Optional local AI
```powershell
ollama pull llama3.2:1b
ollama serve
```

## Scripts
- `npm run dev` frontend + backend
- `npm run build` frontend production build
- `npm --prefix server test` backend tests

See [docs/GUIDE.md](docs/GUIDE.md) for credential setup and docs/ for architecture, API and security details. Gmail OAuth/sending, external job-search providers, automated company research, recruiter contact discovery and scheduled research are not implemented yet.

### Resume manager

The authenticated Resume Manager accepts selectable-text PDF files up to 5 MB. Files remain private in `server/uploads/resumes` (ignored by Git); extracted email, phone and supported skills are shown for review. Profile fields are changed only after the user explicitly selects and approves them. Scanned/image-only PDFs are not currently supported. See [API documentation](docs/API.md).
