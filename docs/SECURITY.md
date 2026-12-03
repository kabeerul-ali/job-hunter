# Security

- Passwords are bcrypt-hashed; protected API routes require JWT authentication.
- Helmet, CORS origin restriction, JSON body limits and API rate limiting are enabled.
- MongoDB queries for user-owned records include the authenticated owner.
- Resume uploads are private, signature-checked PDFs in an ignored non-static folder; storage filenames are not returned.
- OAuth access/refresh tokens are encrypted using AES-256-GCM. Configure a private 32-byte TOKEN_ENCRYPTION_KEY (64 hex characters or base64 encoding of 32 bytes). Never expose or commit it.
- Gmail sends only a draft that is explicitly approved, linked to a contact manually marked verified, and sent after a separate confirmation. No bulk or scheduler-driven email sends.
- Incoming email bodies are treated as untrusted content. AI-generated copy and web search snippets are not trusted facts.
- Contact records require a public source URL and begin unverified; never guess email patterns or collect private personal contact information.
- Real .env files, tokens, OAuth credentials, uploads, local databases and logs must remain out of Git.

For internet-facing deployment, add HTTPS, secure cookie/session strategy, database network restrictions, backups, monitoring, dependency scanning and production-grade secret rotation. This repository's intended initial runtime is local-first.
