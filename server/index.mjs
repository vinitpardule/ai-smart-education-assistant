import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { demoTutor } from './demo-tutor.mjs';
import { getBankQuestions, QUIZ_META } from './quiz-bank.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT || 4173);

// Optional .env file in the project root (KEY=value lines). Real environment
// variables always win over the file because we only set missing keys.
try {
  const envPath = path.join(ROOT, '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      if (key && process.env[key] === undefined) process.env[key] = value;
    }
  }
} catch (e) {
  console.warn('Could not read .env file:', e.message);
}

const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
const AI_CONFIGURED = GEMINI_API_KEY.length > 0;

const SUBJECTS = ['Mathematics', 'Science', 'English', 'Computer Science', 'General Knowledge'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const LENGTHS = [5, 10];

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '200kb' }));

/* ------------------------------- status ------------------------------- */

app.get('/api/status', (_req, res) => {
  res.json({
    aiConfigured: AI_CONFIGURED,
    provider: AI_CONFIGURED ? 'gemini' : 'demo',
    model: AI_CONFIGURED ? GEMINI_MODEL : null,
    demoLabel: AI_CONFIGURED
      ? null
      : 'Demo Mode — no Gemini API key configured on the server; answers come from a built-in educational assistant and a predefined sample question bank.',
  });
});

/* ------------------------------- Gemini ------------------------------- */

async function callGemini({ systemInstruction, contents, json = false, maxOutputTokens = 2048 }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`;
  const body = {
    contents,
    generationConfig: {
      temperature: json ? 0.6 : 0.7,
      maxOutputTokens,
      ...(json ? { responseMimeType: 'application/json' } : {}),
    },
    ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
  };
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': GEMINI_API_KEY,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(45000),
  });
  const text = await resp.text();
  if (!resp.ok) {
    let detail = text.slice(0, 500);
    try {
      const parsed = JSON.parse(text);
      detail = parsed?.error?.message || detail;
    } catch {
      /* keep raw text */
    }
    const err = new Error(`Gemini API returned ${resp.status}: ${detail}`);
    err.status = resp.status === 429 ? 429 : 502;
    throw err;
  }
  const data = JSON.parse(text);
  const parts = data?.candidates?.[0]?.content?.parts;
  const out = Array.isArray(parts) ? parts.map((p) => p?.text || '').join('') : '';
  if (!out.trim()) {
    const blockReason = data?.promptFeedback?.blockReason;
    const finish = data?.candidates?.[0]?.finishReason;
    const err = new Error(`Gemini returned no text${blockReason ? ` (blocked: ${blockReason})` : ''}${finish ? ` (finish: ${finish})` : ''}.`);
    err.status = 502;
    throw err;
  }
  return out;
}

/* -------------------------------- chat -------------------------------- */

const TUTOR_SYSTEM = `You are "Smart AI Tutor", a friendly educational assistant inside a college capstone project app for UN SDG 4 (Quality Education).
Rules:
- Explain topics simply and clearly for the selected subject.
- Give step-by-step explanations and at least one concrete example.
- For math, show the working line by line and check the answer.
- For programming, give short readable code snippets with comments.
- Answer academic questions on Mathematics, Science, English, Computer Science and General Knowledge.
- Encourage independent learning: end with a short tip or a small practice question, never do a student's graded assignment for them.
- Be encouraging, concise (under ~300 words unless the student asks for detail), and use plain English.
- Use simple markdown (bold, short lists, fenced code blocks) for readability.`;

app.post('/api/chat', async (req, res) => {
  try {
    const { subject, messages } = req.body || {};
    const activeSubject = SUBJECTS.includes(subject) ? subject : 'General Knowledge';
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages are required' });
    }
    const cleaned = messages
      .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m?.content === 'string')
      .slice(-16)
      .map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', text: m.content.slice(0, 6000) }));
    const lastUser = [...cleaned].reverse().find((m) => m.role === 'user');
    if (!lastUser || !lastUser.text.trim()) {
      return res.status(400).json({ error: 'A user message is required' });
    }

    if (!AI_CONFIGURED) {
      return res.json({
        mode: 'demo',
        reply: demoTutor(activeSubject, lastUser.text),
        note: 'Demo Mode: no Gemini API key is configured on the server.',
      });
    }

    const system = `${TUTOR_SYSTEM}\n\nCurrent subject selected by the student: ${activeSubject}. Keep the answer focused on this subject; if asked about something else, still help and relate it back.`;
    const reply = await callGemini({
      systemInstruction: system,
      contents: cleaned.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
    });
    return res.json({ mode: 'ai', reply, model: GEMINI_MODEL });
  } catch (err) {
    console.error('[chat error]', err.message);
    return res.status(500).json({ error: 'Chat request failed', detail: err.message });
  }
});

/* -------------------------------- quiz -------------------------------- */

function validateQuestions(raw, count) {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.questions) ? raw.questions : null;
  if (!list) return null;
  const out = [];
  for (const item of list) {
    if (!item || typeof item.question !== 'string') continue;
    if (!Array.isArray(item.options) || item.options.length !== 4) continue;
    const options = item.options.map((o) => String(o).trim());
    if (options.some((o) => !o)) continue;
    let answer = Number(item.answer);
    if (!Number.isInteger(answer) || answer < 0 || answer > 3) continue;
    const explanation = typeof item.explanation === 'string' && item.explanation.trim() ? item.explanation.trim() : 'See the correct option above.';
    out.push({ id: `ai-${Date.now()}-${out.length}`, question: item.question.trim(), options, answer, explanation });
  }
  if (out.length < count) return null;
  return out.slice(0, count);
}

app.post('/api/quiz', async (req, res) => {
  try {
    const { subject, difficulty, count, source } = req.body || {};
    if (!SUBJECTS.includes(subject) || !DIFFICULTIES.includes(difficulty) || !LENGTHS.includes(Number(count))) {
      return res.status(400).json({ error: 'Invalid subject, difficulty or count' });
    }
    const n = Number(count);

    if (source === 'bank' || !AI_CONFIGURED) {
      const questions = getBankQuestions(subject, difficulty, n);
      return res.json({
        mode: 'demo',
        source: 'sample-bank',
        questions,
        note: AI_CONFIGURED
          ? 'Sample question bank used at the learner\'s request.'
          : 'Demo Mode: predefined sample question bank (no Gemini API key configured).',
      });
    }

    const prompt = `Generate ${n} multiple-choice quiz questions for the subject "${subject}" at "${difficulty}" difficulty for college-level learners.
Return ONLY JSON of the form:
{"questions":[{"question":"...","options":["A text","B text","C text","D text"],"answer":0,"explanation":"short explanation of why the answer is correct"}]}
Rules:
- Exactly 4 options per question, exactly one correct answer.
- "answer" is the 0-based index of the correct option (0, 1, 2 or 3).
- Questions must be factual, self-contained, unambiguous and different from each other.
- Vary the position of the correct option across questions.
- Explanations: one or two short sentences.`;

    let questions = null;
    let lastErr = null;
    for (let attempt = 0; attempt < 2 && !questions; attempt++) {
      try {
        const text = await callGemini({
          systemInstruction: 'You are a careful exam-question writer. Output valid JSON only.',
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          json: true,
          maxOutputTokens: 4096,
        });
        let parsed;
        try {
          parsed = JSON.parse(text);
        } catch {
          const match = text.match(/\{[\s\S]*\}/);
          parsed = match ? JSON.parse(match[0]) : null;
        }
        questions = validateQuestions(parsed, n);
        if (!questions) lastErr = new Error('AI returned questions in an unexpected format');
      } catch (e) {
        lastErr = e;
      }
    }
    if (!questions) {
      return res.status(502).json({
        error: 'AI quiz generation failed',
        detail: lastErr?.message || 'Unknown error',
        canUseSampleBank: true,
      });
    }
    return res.json({ mode: 'ai', source: 'gemini', model: GEMINI_MODEL, questions });
  } catch (err) {
    console.error('[quiz error]', err.message);
    return res.status(500).json({ error: 'Quiz request failed', detail: err.message });
  }
});

app.get('/api/quiz-meta', (_req, res) => {
  res.json({ ...QUIZ_META, subjects: SUBJECTS, difficulties: DIFFICULTIES, lengths: LENGTHS });
});

/* ------------------------------ static ------------------------------ */

if (fs.existsSync(DIST)) {
  app.use(express.static(DIST, { index: false }));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
    res.sendFile(path.join(DIST, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => res.status(200).send('Frontend not built yet. Run "npm run build".'));
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`AI Smart Education Assistant listening on http://0.0.0.0:${PORT} (AI: ${AI_CONFIGURED ? GEMINI_MODEL : 'demo fallback'})`);
});
