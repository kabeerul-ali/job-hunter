# Architecture

React + Vite client, modular Express API, MongoDB/Mongoose persistence and optional local Ollama. Backend routes are split by authentication, profile, jobs, applications, dashboard and AI. Mongoose models define account, profile, job and application records.

All personal records are scoped to the authenticated account. A job is unverified by default. Duplicate detection normalizes company, title and application/source URL. The current match score is simple exact skill overlap, not an AI assessment.

Ollama is called on localhost. AI output is untrusted and requires human review. No mail-sending endpoint exists.

Deferred: Gmail OAuth, verified public company/contact research, resume upload/parsing, job-search provider adapters, scheduler and reply processing.