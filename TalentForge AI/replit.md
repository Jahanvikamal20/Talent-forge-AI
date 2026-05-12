# TalentForge AI

An AI-powered Resume Analysis and Mock Interview SaaS platform built on Replit.

## Tech Stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS + shadcn/ui + Framer Motion
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (via Drizzle ORM)
- **Auth**: Replit Auth (OIDC)
- **AI**: GPT-5.1 via Replit AI Integrations
- **PDF Parsing**: pdf-parse (CommonJS, via createRequire for ESM compat)
- **File Upload**: multer

## Features

- **PDF Resume Upload**: Drag-and-drop with server-side PDF parsing and ATS analysis
- **ATS Scoring**: AI-powered scoring (0-100) with strengths, weaknesses, suggestions, missing keywords
- **Resume vs Job Description Match**: AI compares resume to a pasted job posting, returns match %, missing skills, and suggestions (POST /api/resumes/:id/job-match)
- **AI Mock Interviews**: Per-role interview sessions with Alex (AI interviewer), structured feedback (Score/Strength/Improvement/Correct Idea, ≤60 words)
- **Voice Interview**: Browser SpeechSynthesis reads AI questions aloud; SpeechRecognition transcribes voice answers
- **Support Chatbot**: Floating chatbot widget for product questions
- **Dark Professional Theme**: Indigo (#6366F1) primary, Purple (#8B5CF6) secondary, Green (#22C55E) accent, on dark navy (#0F172A)

## Architecture

- `shared/schema.ts` — Drizzle schema + Zod insert schemas + types
- `server/storage.ts` — All DB CRUD operations (IStorage interface)
- `server/routes.ts` — Express API routes (thin, delegates to storage)
- `client/src/pages/` — Page components (Dashboard, ResumeDetail, InterviewSession, InterviewsList, Landing)
- `client/src/components/` — Shared components (Navigation, ResumeCard, SupportChatbot, dialogs)
- `client/src/hooks/` — React Query hooks for data fetching

## Key API Endpoints

- `POST /api/resumes` — Upload resume (multipart/form-data)
- `POST /api/resumes/:id/analyze` — AI ATS analysis
- `POST /api/resumes/:id/job-match` — Job description match
- `POST /api/interviews` — Create interview session
- `POST /api/interviews/:id/messages` — Send answer, get AI question + feedback
- `POST /api/support/chat` — Support chatbot

## Database Schema

- `resumes` — id, userId, title, content, atsScore, analysis (jsonb), jobMatchAnalysis (jsonb), createdAt
- `interviews` — id, userId, jobRole, jobDescription, status, feedback, score, createdAt
- `interview_messages` — id, interviewId, role, content, feedback (jsonb), createdAt
