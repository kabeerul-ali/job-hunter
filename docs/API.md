# API reference

Base: http://localhost:5000/api. Protected endpoints require Authorization: Bearer <token>.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /health | API health |
| POST | /auth/register | Register |
| POST | /auth/login | Login |
| GET | /auth/me | Current account |
| GET, PUT | /profile | Read/update profile |
| GET, POST | /jobs | List/create jobs |\n| GET | /jobs/matches | Rank owned jobs against the authenticated candidate profile with explainable skill, role and location factors |
| DELETE | /jobs/:id | Delete owned job |
| GET, POST | /applications | List/track jobs |
| PATCH | /applications/:id | Update application |
| GET | /dashboard | Account metrics |
| GET | /ai/status | Local Ollama status |
| POST | /ai/email-draft | Generate editable draft |

Application statuses: Discovered, Shortlisted, Researching, Draft Ready, Awaiting Approval, Sent, Replied, Interview, Rejected, Follow-up Required, Closed. The API rejects changing status to Sent through the generic update endpoint; this avoids implying that an email was sent by the app.

## Resume management (authenticated)

All resume endpoints require `Authorization: Bearer <token>`. Upload uses multipart form data with field `resume`.

| Method | Endpoint | Purpose | Body |
|---|---|---|---|
| GET | /resumes | List the current user's resumes and extraction previews | — |
| POST | /resumes/upload | Validate, privately store and extract a PDF (5 MB max) | multipart: resume |
| PATCH | /resumes/:id/primary | Set one owned resume as primary | — |
| POST | /resumes/:id/apply | Explicitly approve extracted fields for profile update | { fields: [email, phone, skills] } |
| DELETE | /resumes/:id | Delete an owned resume and its private file | — |

Uploads are stored under `server/uploads/resumes`, never exposed as static assets. Only selectable-text PDFs are supported; image-only/scanned PDFs require OCR and are rejected with a clear message. Extraction is heuristic and must be reviewed. The apply endpoint only writes explicitly selected, detected values; skills are merged without duplicates. Responses never expose the private storage filename.


## Company research (authenticated)

| Method | Endpoint | Purpose | Notes |
|---|---|---|---|
| GET | /companies?q=&status= | List the current user's company records | Optional name search and unresearched/researched filter |
| POST | /companies | Create a company research record | Name required; URLs must be valid HTTP(S) |
| PATCH | /companies/:id | Update an owned company record | Same validation as create |
| DELETE | /companies/:id | Delete an owned company record | Does not delete jobs/applications |

Company records can include official website, careers URL, industry, description, headquarters, locations, technology stack, research notes and up to 20 source links. A source URL marks the record as researched, but the application does not independently verify the source or the facts entered. All records are account-scoped.


## Master plan

The authenticated workspace exposes a client-side feature register at `/master`. It reflects delivered, basic and pending modules; it is a status dashboard, not an API task runner.

## Automated job discovery (authenticated)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /discovery?q=&location=&greenhouse=&lever= | Search Remotive/Arbeitnow plus optional Greenhouse and Lever public board IDs (up to 5 each) |
| POST | /discovery/import | Save one result from the current provider cache using { externalId, provider }; duplicate-safe and account-scoped |

Remotive and Arbeitnow feeds are cached in backend memory for six hours. Optional Greenhouse and Lever board feeds are also cached per board for six hours. Supply comma-separated public board identifiers in the search fields; up to five per provider are accepted. These are official public ATS endpoints, not general web searches: a company must publish jobs on that ATS and the correct board/site identifier must be known. Greenhouse uses boards-api.greenhouse.io; Lever uses api.lever.co. Every result retains its original listing URL and remains unverified until the user checks it. Remotive listings may be delayed by 24 hours; Arbeitnow focuses mainly on Europe and remote roles. Coverage is not comprehensive or guaranteed for India. Invalid/nonexistent board IDs may return no results.

