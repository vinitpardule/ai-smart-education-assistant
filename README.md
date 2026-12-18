# AI Smart Education Assistant

**Learn Smarter, Grow Better.** A working web prototype for a college Capstone Project on **UN SDG 4 – Quality Education**.

## Features

- **Dashboard** — welcome, subject overview, AI Tutor and Quiz quick access, real statistics from browser `localStorage` (quizzes completed, average score, questions answered, streak, 7-day activity chart, recent activity, recent quiz results).
- **Smart AI Tutor** — chat with user/AI bubbles, loading indicator, subject selector, session chat history, new conversation and clear chat. Uses the Google Gemini API when a key is configured on the server, otherwise a clearly labelled **Demo Mode** educational assistant.
- **Subjects** — Mathematics, Science, English, Computer Science, General Knowledge — each with a "Start Learning" button that opens the AI Tutor with that subject pre-selected.
- **Quiz** — pick subject, difficulty (Easy/Medium/Hard) and length (5 or 10); multiple-choice questions, next/previous navigation, submit, automatic scoring, and a full answer review with explanations. Uses Gemini-generated questions when the API is live, otherwise a labelled predefined sample question bank.
- **Student Progress** — total quizzes, average/best score, correct answers, subject-wise performance, recent results — all from real `localStorage` quiz history.
- **About SDG 4** — what SDG 4 is, why quality education matters, the problems it addresses and how this app helps.

## Tech stack

- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS v4, React Router (hash routes), Lucide icons
- **Backend:** Node.js + Express (serves the built app and exposes `/api/status`, `/api/chat`, `/api/quiz`)
- **Storage:** browser `localStorage` — no database, no auth, no paid services
- **AI (optional):** Google Gemini API via a server-side key (`GEMINI_API_KEY`). The key never reaches the browser; the frontend only calls the server's `/api/chat` and `/api/quiz`.

## Run locally

```bash
npm install
npm run build
npm start          # http://localhost:4173
```

The downloadable zip already contains a freshly built `dist/` folder, so `npm install --omit=dev && npm start` is enough to run it without a build step.

Development with hot reload:

```bash
npm run dev        # Vite dev server (proxies /api to localhost:4173)
node server/index.mjs
```

## Enable the live Gemini AI (free tier)

1. Get a free API key at https://aistudio.google.com/app/apikey
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY=your_key_here` (or export it in the environment).
3. Restart the server (`pm2 restart ...` / `npm start`).

The sidebar and AI Tutor page show **"Live AI · gemini-2.5-flash"** once the key is detected. Without a key they show **"Demo Mode"**, and the tutor/quiz clearly state that the built-in fallback assistant and sample question bank are being used — API success is never faked. You can change the model with `GEMINI_MODEL`.

## Project structure

```
server/
  index.mjs        Express server + Gemini proxy + static hosting
  demo-tutor.mjs   Rule-based educational fallback assistant (Demo Mode)
  quiz-bank.mjs    150 predefined MCQs (5 subjects × 3 difficulties × 10)
src/
  components/      Layout (sidebar), Markdown renderer
  pages/           Dashboard, Chatbot, Subjects, Quiz, Progress, About
  lib/             types, subjects, localStorage store, API client, formatting
```
