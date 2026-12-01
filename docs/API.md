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