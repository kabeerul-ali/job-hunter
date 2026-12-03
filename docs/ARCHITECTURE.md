# Architecture

React 18 + Vite client, modular Express API, MongoDB/Mongoose persistence and optional local Ollama. Routes are grouped by auth, profile, jobs, applications, dashboard, resumes, companies, discovery, workflow, Gmail and notifications. Services isolate resume parsing, job discovery/matching, token encryption and local scheduling.

## Domain records
- User and Profile: account identity and candidate facts.
- Resume: private PDF metadata, extracted text and explicitly approved fields.
- Company and RecruitmentContact: research notebook, public contact provenance and explicit verification state.
- Job and Application: source-attributed opportunities, explainable match facts, workflow status and timeline.
- EmailDraft and GmailConnection: editable drafts, approval/sent state and encrypted OAuth tokens.
- EmailReply: Gmail thread replies linked to an outreach draft/application.
- AutomationSetting and ResearchRun: per-user local schedule and execution history.

All personal records are scoped to the authenticated owner. Jobs are unverified by default; contacts begin unverified. The contact verification endpoint requires an explicit user confirmation and source URL. Email approval and sending require a verified contact matching the recipient. The send endpoint requires explicit approval and records Gmail message/thread IDs.

## External services
- Remotive and Arbeitnow public feeds plus optional official Greenhouse/Lever public ATS board APIs. Cache is process-local; imported listings retain source URLs and remain unverified.
- Ollama is called on localhost; failure is isolated and no mail is sent by AI generation.
- Optional Google Custom Search JSON API provides research leads only. The application does not silently convert snippets into verified company facts or recruiter identities.
- Gmail uses Google OAuth 2.0 and Gmail API. Tokens are encrypted at rest using AES-256-GCM with a user-provided 32-byte key. Access tokens are never returned to the client. Sending is per-draft and user-approved; bulk/background sending is absent.

## Scheduler
A lightweight in-process interval checks enabled AutomationSetting records once per minute. Due runs query supported public job feeds, upsert new opportunities using an owner-scoped duplicate key and record ResearchRun history. No overlapping run is allowed per user. It operates only while the backend is running; it is not a cloud/24x7 service.

## Known limitations
Selectable-text PDF only; no DOCX or OCR. Contact research requires human source review; automated web search is optional and may return incomplete results. Gmail OAuth requires a Google Cloud project, Gmail API enablement, consent screen and local redirect URI. Provider coverage is incomplete. The matching score is a transparent heuristic, not a hiring prediction.
