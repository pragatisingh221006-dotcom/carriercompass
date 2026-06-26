# Career Compass — PRD

## Original Problem Statement
Build a modern AI-powered web app "Career Compass" that helps students identify skill gaps, receive a personalized career roadmap, and understand how prepared they are for their dream career.

Core flow: Profile → Resume Upload (PDF) → Career Goal Selection → Skill Gap Analysis (readiness score 0-100) → Personalized Monthly Roadmap → Dashboard with progress tracker.

Target users: College students, recent graduates, early-career professionals.

UI: Modern startup style, clean dashboard, mobile responsive, white background, dark blue & purple accents.

Scope V1: Only Career Goal → Skill Gap Analysis → Roadmap → Readiness Score. NO job listings, scholarships, competitions, or opportunity feeds.

## Architecture
- **Backend**: FastAPI + MongoDB (Motor async). LLM via emergentintegrations (Claude Sonnet 4.5 — `claude-sonnet-4-5-20250929`). PDF parsing via `pypdf`.
- **Frontend**: React 19 + react-router 7 + Tailwind + Shadcn UI + lucide-react icons + sonner toasts.
- **No auth** — single-session profile stored in localStorage (`career_compass_profile_id`).

## What's Implemented (2026-02 — initial MVP)
- Backend endpoints (all under `/api`):
  - `GET /careers` — 7 careers seeded (digital_marketing, data_analyst, business_analyst, teacher, hr_executive, product_manager, software_developer) with core_skills/soft_skills/tools.
  - `GET /careers/{id}` — career detail.
  - `POST /profile` — create profile.
  - `GET /profile/{id}` — fetch.
  - `PATCH /profile/{id}` — update.
  - `POST /profile/{id}/resume` — PDF upload → text extract → Claude extracts skills, experience, certifications, projects (merges skills into profile).
  - `POST /analyze` — LLM produces readiness_score (0-100), strengths, missing_skills, strength_areas, improvement_areas, summary, and 4-6 month roadmap with steps {id, month, title, skills, projects, portfolio, resources}.
  - `POST /profile/{id}/progress` — toggle roadmap step completion.
- Frontend pages:
  - **Landing** (`/`) — hero, features, careers showcase, CTAs.
  - **Onboarding** (`/onboarding`) — 4-step wizard: Profile → Resume Upload → Career Selection → Analyze.
  - **Dashboard** (`/dashboard`) — animated circular readiness gauge, strengths, gaps, progress bar, tabs (Roadmap vertical timeline, Skills matrix), refresh & change-career actions.

## Known Issue
- **Emergent Universal LLM key has $0 budget** — analyze & resume parse fail until user tops up at Profile → Universal Key → Add Balance. All other flows work.

## Backlog (P0 / P1 / P2)
- P0: Top up Emergent LLM key budget (user action).
- P1: Multi-profile / accounts (auth) — switch between saved analyses.
- P1: Compare multiple careers side by side.
- P1: Export roadmap as PDF.
- P2: Email reminders for monthly milestones.
- P2: Curated learning links per skill (Coursera / YouTube).
- P2: Streaming LLM responses for faster perceived analysis.

## Test Credentials
N/A — no auth in V1.
