# Security

Passwords are bcrypt-hashed. API routes require JWT authentication and user-owned record queries. Helmet, CORS origin allowlisting, JSON size limits and API rate limiting are enabled.

Keep real .env files, tokens, uploads, database files and logs out of Git. Gmail OAuth is not implemented. Do not store private resumes in public static folders. Treat AI-generated copy as untrusted and verify every claim and recipient before using it.

For any internet-facing deployment, configure HTTPS, strong secrets, database access restrictions, backups, monitoring and a hardened session strategy.