# Windows PowerShell setup

1. Install Node.js 20 LTS and MongoDB Community Server. Start the MongoDB service.
2. From the repository root run:
```powershell
Copy-Item server/.example.env server/.env
Copy-Item client/.example.env client/.env
notepad server/.env
```
Set a long random JWT_SECRET and confirm MONGODB_URI. Keep server/.env private.
3. Install packages:
```powershell
npm install
npm --prefix server install
npm --prefix client install
```
4. Optional AI:
```powershell
ollama pull llama3.2:1b
ollama serve
```
5. Start:
```powershell
npm run dev
```
Open http://localhost:5173. API health: http://localhost:5000/api/health.
6. Build frontend: `npm run build`.

The API requires MongoDB at startup. Ollama is optional; other app features remain available without it.