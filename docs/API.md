# API reference

Base: http://localhost:5000/api. Protected endpoints require Authorization: Bearer <token>.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /health | API health |
| POST | /auth/register | Register |
| POST | /auth/login | Login |
| GET | /auth/me | Current account |
| GET, PUT | /profile | Read/update profile |
| GET, POST | /jobs | List/create jobs |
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
