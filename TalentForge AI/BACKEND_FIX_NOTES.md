# Backend Fix Notes

## What Was Broken

### 1. Wrong AI Model (`gpt-5.1` doesn't exist)
The original `server/routes.ts` used `openai.chat.completions.create()` with model `"gpt-5.1"`, which is not a real model. This caused all AI features (Resume Analyze, Mock Interview, Support Chat) to fail.

**Fix:** Replaced all OpenAI calls with the Anthropic SDK using `claude-sonnet-4-20250514`.

### 2. Broken PDF Parser
The original code used `PDFParse` via `createRequire` incorrectly:
```ts
const { PDFParse } = _require("pdf-parse");
const parser = new PDFParse({ url: `file://${tmpPath}` });
```
`pdf-parse` does not export a class called `PDFParse` — it exports a function. This caused PDF uploads to crash.

**Fix:** Replaced with correct usage:
```ts
import pdfParse from "pdf-parse";
const data = await pdfParse(buffer);
return data.text;
```

### 3. Missing `@anthropic-ai/sdk` Dependency
Added to `package.json`.

---

## Setup Instructions

### 1. Install dependencies
```bash
npm install
```

### 2. Set your Anthropic API key
Add to your `.env` file or environment (Replit Secrets):
```
ANTHROPIC_API_KEY=your_api_key_here
```
Get your key at: https://console.anthropic.com

### 3. Run the app
```bash
npm run dev
```

---

## Features Now Working
- ✅ **Resume Analyze button** — uploads PDF/text, extracts content, sends to Claude for ATS score + feedback
- ✅ **Re-analyze** existing resumes
- ✅ **Job Match** — compare resume against a job description
- ✅ **Mock Interview** — start interview sessions with AI interviewer "Alex"
- ✅ **Interview Chat** — send answers, get scored feedback + next question
- ✅ **Support Chatbot** — general help assistant
