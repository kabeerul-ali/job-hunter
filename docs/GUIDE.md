# Job Hunter — Credential & Integration Setup Guide

Never share credentials in chat or commit them. Store real values only in local env files.

## 1. Create local environment files

Run from the repository root in PowerShell:
```powershell
Copy-Item server/.example.env server/.env
Copy-Item client/.example.env client/.env
notepad server/.env
notepad client/.env
```
Restart the development server after editing.

## 2. MongoDB (required)

Get a connection string from https://cloud.mongodb.com/ or use local MongoDB Community Server.
1. In Atlas create/select a cluster.
2. Database Access → create a database user (not your Atlas website login).
3. Network Access → allow your current public IP.
4. Database → Connect → Drivers → Node.js → copy URI.
5. Replace username, password and database name in `MONGODB_URI` in `server/.env`. URL-encode special characters in the DB password.
Example shape only: `mongodb+srv://DB_USER:DB_PASSWORD@YOUR_CLUSTER.mongodb.net/job_hunter?retryWrites=true&w=majority`
Keep the URI private.

## 3. JWT secret (required)

Generate locally:
```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
Paste output into `JWT_SECRET` in server/.env. Never use the placeholder value.

## 4. Ollama (optional; no API key)

Install/start Ollama, then:
```powershell
ollama pull llama3.2:1b
ollama serve
```
Defaults: `OLLAMA_BASE_URL=http://127.0.0.1:11434`, `OLLAMA_MODEL=llama3.2:1b`. Current Ollama feature creates editable email drafts only.

## 5. Gmail OAuth (future module — not active yet)

Gmail OAuth/send is not implemented yet. Preparing credentials does not make the current app connect/send.
When the Gmail module is delivered:
1. Open https://console.cloud.google.com/ and create/select a Google Cloud project.
2. APIs & Services → Library → enable Gmail API.
3. Configure OAuth consent screen; add your own Google account as a test user when required.
4. Credentials → Create Credentials → OAuth client ID → Web application.
5. Add the exact redirect URI configured in `GOOGLE_REDIRECT_URI` (initial planned local URI: `http://localhost:5000/api/gmail/oauth/callback`).
6. Copy Client ID and Client Secret to `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in server/.env only.
7. Never add the client secret to a VITE_ variable. Use least-privilege scopes; Gmail sending and reply-reading need different permissions and may require Google verification/testing configuration.
Official docs: https://developers.google.com/workspace/gmail/api/quickstart/nodejs

## 6. Automated job discovery (active)

Job Discovery currently uses Remotive and Arbeitnow public feeds. It also supports optional Greenhouse and Lever company career boards through their public ATS APIs; no API keys are required for these public endpoints. Open Job discovery in the app, search by role/skill and optional location, review each original Remotive listing, then choose Save job to import it into Opportunities. Imported listings are marked unverified until you confirm the original page is still accepting applications.

Remotive says listings may be delayed by 24 hours, requires source attribution and a link to the original listing, and advises fetching no more than four times daily. Arbeitnow focuses mainly on Europe and remote roles and requires a link back to Arbeitnow.com; its API access may be revoked. Job Hunter caches each feed in backend memory for six hours. Neither feed guarantees all India-based/on-site vacancies. For Greenhouse or Lever, enter a company's public board/site identifier in the optional fields in Job Discovery (comma-separated, maximum five each). These IDs are not company names or domains; use the identifier in the official careers board URL. Only companies using those ATS platforms can be searched. The first uncached search after backend restart needs internet access.

No search API key is required for this provider. Other search integrations remain future optional work; check each provider's current price, quota and terms before enabling one. Never put API keys in client/.env.

## 7. Token encryption key (future module — not active yet)

`TOKEN_ENCRYPTION_KEY` is reserved for a future encrypted Gmail token vault and is not read by the current code. When that vault is implemented, generate 32 bytes locally:
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Do not rely on this key until token encryption is implemented; losing it could make encrypted tokens unrecoverable.

## 8. Frontend API URL

Set `VITE_API_URL=http://localhost:5000/api` in client/.env. VITE_ values are public in the browser; never place passwords, JWT secrets, OAuth secrets, tokens or private search keys there.

## 9. Start

```powershell
npm install
npm --prefix server install
npm --prefix client install
npm run dev
``
Open http://localhost:5173. API health: http://localhost:5000/api/health.

## Credential checklist
- [ ] MongoDB URI set in server/.env
- [ ] Strong JWT secret generated locally
- [ ] Ollama installed/model available (optional)
- [ ] Google OAuth credentials prepared (future integration, not active)
- [ ] Search provider chosen (future integration, not active)

Never upload real .env files, OAuth JSON files, tokens, resumes or database exports to GitHub. Rotate any secret that is accidentally exposed.
