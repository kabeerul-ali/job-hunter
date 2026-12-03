# Windows PowerShell setup

## Requirements
- Node.js 20 LTS
- MongoDB Community Server running locally, or a MongoDB Atlas connection
- Ollama is optional; the default local model is llama3.2:1b
- Gmail and Google Custom Search are optional integrations

## Configure environment
From the repository root:
```powershell
Copy-Item server/.example.env server/.env
Copy-Item client/.example.env client/.env
notepad server/.env
```
Set MONGODB_URI and a long private JWT_SECRET. Do not commit either .env file. For Gmail, optionally set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI and TOKEN_ENCRYPTION_KEY. TOKEN_ENCRYPTION_KEY must be 64 hexadecimal characters (32 random bytes). Generate one locally with:
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
In Google Cloud, enable Gmail API, configure the OAuth consent screen and add this exact redirect URI:
`http://localhost:5000/api/gmail/oauth/callback`
Use the minimum requested scopes in server/.env. Google may require OAuth app testing-user setup while the consent screen is in testing mode.

Optional research search: set SEARCH_PROVIDER=google_cse, SEARCH_API_KEY and SEARCH_ENGINE_ID after enabling Google Custom Search JSON API. Search snippets are unverified leads; manually inspect sources before recording facts or contacts.

## Install and start
```powershell
npm install
npm --prefix server install
npm --prefix client install
ollama pull llama3.2:1b
``
Ollama is optional; skip the pull command if you do not want local AI.
Start both frontend and backend with the one-command launcher:
```powershell
powershell -ExecutionPolicy Bypass -File .\START-JOB-HUNTER.ps1
``
Or use `npm run dev`. Open http://localhost:5173. API health: http://localhost:5000/api/health.

## Test and build
```powershell
npm --prefix server test
npm --prefix client run build
``

The API requires MongoDB at startup. Gmail and search integrations remain disabled until optional credentials are configured. Scheduled job discovery runs only while this local backend computer is powered on and connected.
