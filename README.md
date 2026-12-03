# Job Hunter

Local-first MERN career research and application workspace for a single candidate account.

## Implemented modules
- Secure registration/login, candidate profile and private PDF resume extraction with explicit profile-field approval.
- Job library, public job feeds (Remotive/Arbeitnow), optional Greenhouse/Lever boards, duplicate-safe imports and explainable matching.
- Company research notebook with source links and timestamps.
- Public recruitment contact records with provenance; contacts start unverified and require the user to review and mark verified.
- Ollama-powered editable email draft generation.
- Persisted drafts, explicit approval queue, Gmail OAuth connect/disconnect, encrypted token storage and one-at-a-time approved sending.
- Gmail thread reply sync, application status timeline and follow-up tracking.
- Local research scheduler with manual Run Now, run history and duplicate prevention.
- Dashboard metrics and unread notification counts based on MongoDB records.

## Safety and limitations
- No fake vacancies or guessed verified recruiter emails.
- Search results are research leads, not verified facts. Review source pages before saving facts or contacts.
- Gmail sending requires a verified public contact, explicit draft approval and a second send confirmation. No bulk or background email sending.
- Gmail and Google Custom Search require optional credentials configured by the user.
- Local schedules run only while this computer and backend are powered on and connected.
- Resume support currently covers selectable-text PDF files; scanned PDF OCR and DOCX extraction are not included.
- Job feed coverage is incomplete and listings must be confirmed at their original source.

## Windows PowerShell quick start
```powershell
Copy-Item server/.example.env server/.env
Copy-Item client/.example.env client/.env
notepad server/.env
npm install
npm --prefix server install
npm --prefix client install
powershell -ExecutionPolicy Bypass -File .\START-JOB-HUNTER.ps1
```
Set a strong private JWT_SECRET and valid MONGODB_URI in server/.env. The launcher checks configuration and starts the frontend and backend. Open http://localhost:5173.

## Optional integrations
- Ollama: `ollama pull llama3.2:1b`, then `ollama serve`.
- Gmail: configure Google OAuth client credentials, redirect URI and TOKEN_ENCRYPTION_KEY in server/.env. See [Windows setup](docs/LOCAL_SETUP.md).
- Company/contact research search: optionally configure Google Custom Search JSON API values. Search results remain unverified until checked.

## Tests and documentation
```powershell
npm --prefix server test
npm --prefix client run build
``
See [API](docs/API.md), [architecture](docs/ARCHITECTURE.md), [security](docs/SECURITY.md) and [local setup](docs/LOCAL_SETUP.md).
