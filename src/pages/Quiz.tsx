import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle2,
  ClipboardList,
  Info,
  Loader2,
  RefreshCw,
  Rocket,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { generateQuiz } from '../lib/api'
import type { Difficulty, QuizQuestion, QuizResult, SubjectName } from '../lib/types'
import { SUBJECTS, getSubjectMeta } from '../lib/subjects'
import { addActivity, addQuizResult, uid } from '../lib/storage'
import { useAiStatus } from '../lib/useAiStatus'

type Phase = 'setup' | 'active' | 'result'

const DIFFICULTIES: { name: Difficulty; blurb: string; tint: string }[] = [
  { name: 'Easy', blurb: 'Foundation concepts', tint: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { name: 'Medium', blurb: 'Standard exam level', tint: 'bg-amber-50 text-amber-700 border-amber-200' },
  { name: 'Hard', blurb: 'Advanced challenge', tint: 'bg-rose-50 text-rose-700 border-rose-200' },
]

const OPTION_LABELS = ['A', 'B', 'C', 'D']

export default function Quiz() {
  const { status } = useAiStatus()
  const [phase, setPhase] = useState<Phase>('setup')
  const [subject, setSubject] = useState<SubjectName>('Mathematics')
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy')
  const [length, setLength] = useState<5 | 10>(5)

  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<{ message: string; canUseSampleBank: boolean } | null>(null)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [answers, setAnswers] = useState<(number | null)[]>([])
  const [current, setCurrent] = useState(0)
  const [quizMode, setQuizMode] = useState<'ai' | 'demo'>('demo')
  const [confirmSubmit, setConfirmSubmit] = useState(false)
  const [result, setResult] = useState<QuizResult | null>(null)

  const live = Boolean(status?.aiConfigured)
  const meta = getSubjectMeta(subject)

  const answeredCount = useMemo(() => answers.filter((a) => a !== null).length, [answers])
  const unanswered = questions.length - answeredCount

  const startQuiz = async (source?: 'bank') => {
    setLoading(true)
    setLoadError(null)
    setConfirmSubmit(false)
    try {
      const res = await generateQuiz({ subject, difficulty, count: length, source })
      if (!res.questions || res.questions.length === 0) {
        throw new Error('No questions were returned. Please try again.')
      }
      setQuestions(res.questions)
      setAnswers(new Array(res.questions.length).fill(null))
      setCurrent(0)
      setQuizMode(res.mode)
      setPhase('active')
    } catch (e) {
      const err = e as Error & { canUseSampleBank?: boolean }
      setLoadError({
        message: err.message || 'Could not create the quiz. Please try again.',
        canUseSampleBank: Boolean(err.canUseSampleBank),
      })
    } finally {
      setLoading(false)
    }
  }

  const selectAnswer = (optionIndex: number) => {
    setAnswers((prev) => prev.map((a, i) => (i === current ? optionIndex : a)))
    setConfirmSubmit(false)
  }

  const finishQuiz = () => {
    const total = questions.length
    const correct = questions.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0)
    const score = Math.round((correct / total) * 100)
    const res: QuizResult = {
      id: uid('quiz'),
      date: new Date().toISOString(),
      subject,
      difficulty,
      total,
      correct,
      score,
      mode: quizMode,
    }
    addQuizResult(res)
    addActivity({
      type: 'quiz',
      text: `Completed a ${subject} quiz (${difficulty})`,
      detail: `Scored ${correct}/${total} · ${score}%`,
    })
    setResult(res)
    setConfirmSubmit(false)
    setPhase('result')
  }

  const resetToSetup = () => {
    setPhase('setup')
    setQuestions([])
    setAnswers([])
    setCurrent(0)
    setResult(null)
    setConfirmSubmit(false)
    setLoadError(null)
  }

  /* ------------------------------- SETUP ------------------------------- */
  if (phase === 'setup') {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">Quiz</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Test your understanding with a multiple-choice quiz. Pick a subject, difficulty and length —
            you'll get instant scoring and short explanations for every question.
          </p>
        </header>

        <div
          className={`flex items-start gap-2 rounded-2xl border px-4 py-3 text-xs leading-relaxed ${
            live
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          {live ? (
            <>
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Live AI mode:</strong> questions are generated on demand by Gemini (
                {status?.model}).
              </span>
            </>
          ) : (
            <>
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Demo Mode:</strong> no Gemini API key is configured on the server, so quizzes use
                the clearly labelled predefined sample question bank (10 questions per subject and
                difficulty).
              </span>
            </>
          )}
        </div>

        {/* Subject */}
        <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">1. Choose a subject</h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {SUBJECTS.map((s) => {
              const selected = s.name === subject
              return (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => setSubject(s.name)}
                  aria-pressed={selected}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition ${
                    selected
                      ? 'border-violet-400 bg-violet-50 shadow-sm ring-2 ring-violet-200'
                      : 'border-slate-200 bg-white hover:border-violet-200 hover:bg-violet-50/40'
                  }`}
                >
                  <span className="text-2xl">{s.emoji}</span>
                  <span className={`text-xs font-bold ${selected ? 'text-violet-800' : 'text-slate-700'}`}>
                    {s.name}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Difficulty + length */}
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900">2. Choose difficulty</h2>
            <div className="mt-3 space-y-2">
              {DIFFICULTIES.map((d) => {
                const selected = d.name === difficulty
                return (
                  <button
                    key={d.name}
                    type="button"
                    onClick={() => setDifficulty(d.name)}
                    aria-pressed={selected}
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                      selected
                        ? 'border-violet-400 bg-violet-50 shadow-sm ring-2 ring-violet-200'
                        : 'border-slate-200 bg-white hover:border-violet-200 hover:bg-violet-50/40'
                    }`}
                  >
                    <span>
                      <span className={`block text-sm font-bold ${selected ? 'text-violet-800' : 'text-slate-800'}`}>
                        {d.name}
                      </span>
                      <span className="block text-[11px] text-slate-500">{d.blurb}</span>
                    </span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                        selected ? 'border-violet-600 bg-violet-600' : 'border-slate-300'
                      }`}
                    >
                      {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900">3. Choose quiz length</h2>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {([5, 10] as const).map((n) => {
                const selected = length === n
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setLength(n)}
                    aria-pressed={selected}
                    className={`rounded-xl border px-4 py-4 text-center transition ${
                      selected
                        ? 'border-violet-400 bg-violet-50 shadow-sm ring-2 ring-violet-200'
                        : 'border-slate-200 bg-white hover:border-violet-200 hover:bg-violet-50/40'
                    }`}
                  >
                    <span className={`block text-2xl font-extrabold ${selected ? 'text-violet-700' : 'text-slate-800'}`}>
                      {n}
                    </span>
                    <span className="block text-[11px] font-semibold text-slate-500">questions</span>
                  </button>
                )
              })}
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
              <p className="font-semibold text-slate-700">Your quiz</p>
              <p className="mt-1">
                {meta.emoji} {subject} · {difficulty} · {length} questions ·{' '}
                {live ? 'Gemini AI generated' : 'Sample question bank (Demo Mode)'}
              </p>
            </div>
          </section>
        </div>

        {loadError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-bold">Could not generate the quiz.</p>
                <p className="mt-1 text-xs leading-relaxed">{loadError.message}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void startQuiz()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Try again
                  </button>
                  {loadError.canUseSampleBank && (
                    <button
                      type="button"
                      onClick={() => void startQuiz('bank')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Use sample question bank instead
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => void startQuiz()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
            {loading ? 'Preparing questions…' : 'Start Quiz'}
          </button>
        </div>
      </div>
    )
  }

  /* ------------------------------- ACTIVE ------------------------------- */
  if (phase === 'active') {
    const q = questions[current]
    const selected = answers[current]
    const isLast = current === questions.length - 1
    const progressPct = Math.round(((current + 1) / questions.length) * 100)

    return (
      <div className="space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              {subject} Quiz
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              {difficulty} · {questions.length} questions ·{' '}
              {quizMode === 'ai' ? 'Gemini AI generated' : 'Sample question bank (Demo Mode)'}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold ${
              quizMode === 'ai'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-amber-200 bg-amber-50 text-amber-700'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            {quizMode === 'ai' ? 'Live AI quiz' : 'Demo Mode · sample bank'}
          </span>
        </header>

        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>
              Question {current + 1} of {questions.length}
            </span>
            <span>{answeredCount} answered</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-violet-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <h2 className="mt-5 text-base font-bold leading-relaxed text-slate-900 sm:text-lg">
            {q.question}
          </h2>

          <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="Answer options">
            {q.options.map((opt, idx) => {
              const isSelected = selected === idx
              return (
                <button
                  key={idx}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => selectAnswer(idx)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                    isSelected
                      ? 'border-violet-400 bg-violet-50 text-violet-900 shadow-sm ring-2 ring-violet-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-violet-200 hover:bg-violet-50/40'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                      isSelected ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {OPTION_LABELS[idx]}
                  </span>
                  <span className="font-medium">{opt}</span>
                </button>
              )
            })}
          </div>

          {/* Question navigator */}
          <div className="mt-5 flex flex-wrap gap-1.5">
            {questions.map((_, idx) => {
              const answered = answers[idx] !== null
              const isCurrent = idx === current
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setCurrent(idx)
                    setConfirmSubmit(false)
                  }}
                  aria-label={`Go to question ${idx + 1}${answered ? ' (answered)' : ''}`}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition ${
                    isCurrent
                      ? 'bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-sm'
                      : answered
                        ? 'bg-violet-100 text-violet-700 hover:bg-violet-200'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              )
            })}
          </div>
        </div>

        {confirmSubmit && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <p className="flex items-start gap-2 text-xs leading-relaxed sm:text-sm">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              You still have <strong>{unanswered}</strong> unanswered question{unanswered === 1 ? '' : 's'}.
              Unanswered questions count as incorrect.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmSubmit(false)}
                className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
              >
                Keep answering
              </button>
              <button
                type="button"
                onClick={finishQuiz}
                className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
              >
                Submit anyway
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setCurrent((c) => Math.max(0, c - 1))
              setConfirmSubmit(false)
            }}
            disabled={current === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" /> Previous
          </button>

          <div className="flex items-center gap-2">
            {!isLast ? (
              <button
                type="button"
                onClick={() => {
                  setCurrent((c) => Math.min(questions.length - 1, c + 1))
                  setConfirmSubmit(false)
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-200 transition hover:brightness-105"
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (unanswered > 0) setConfirmSubmit(true)
                  else finishQuiz()
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-200 transition hover:brightness-105"
              >
                <CheckCircle2 className="h-4 w-4" /> Submit Quiz
              </button>
            )}
          </div>
        </div>

        <div className="flex justify-between gap-3">
          <button
            type="button"
            onClick={resetToSetup}
            className="text-xs font-semibold text-slate-500 underline-offset-2 hover:text-slate-700 hover:underline"
          >
            ← Cancel quiz
          </button>
          {!isLast && (
            <button
              type="button"
              onClick={() => {
                if (unanswered > 0) setConfirmSubmit(true)
                else finishQuiz()
              }}
              className="text-xs font-semibold text-violet-600 underline-offset-2 hover:text-violet-800 hover:underline"
            >
              Submit early
            </button>
          )}
        </div>
      </div>
    )
  }

  /* ------------------------------- RESULT ------------------------------- */
  if (phase === 'result' && result) {
    const pct = result.score
    const headline =
      pct >= 90
        ? 'Outstanding work! 🌟'
        : pct >= 75
          ? 'Great job! 👏'
          : pct >= 50
            ? 'Good effort — keep going! 💪'
            : 'A good start — review and try again! 📘'
    const subline =
      pct >= 90
        ? 'You have mastered this topic. Try a harder difficulty next.'
        : pct >= 75
          ? 'You have a strong grasp. Review the explanations below to polish the rest.'
          : pct >= 50
            ? 'You are getting there. Read the explanations below and retry.'
            : 'Mistakes are part of learning. Study each explanation below, then try again.'

    return (
      <div className="space-y-5">
        <header>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">Quiz Results</h1>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            {subject} · {result.difficulty} · {result.total} questions ·{' '}
            {result.mode === 'ai' ? 'Gemini AI generated' : 'Sample question bank (Demo Mode)'}
          </p>
        </header>

        <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#ede9fe" strokeWidth="12" />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke={pct >= 80 ? '#10b981' : pct >= 50 ? '#8b5cf6' : '#f43f5e'}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${(pct / 100) * 314.16} 314.16`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold text-slate-900">{pct}%</span>
                <span className="text-[11px] font-semibold text-slate-500">score</span>
              </div>
            </div>

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <h2 className="text-xl font-extrabold text-slate-900">{headline}</h2>
              <p className="mt-1 text-sm text-slate-600">{subline}</p>
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl bg-emerald-50 p-3 text-center">
                  <p className="text-xl font-extrabold text-emerald-700">{result.correct}</p>
                  <p className="text-[11px] font-semibold text-emerald-700/80">Correct</p>
                </div>
                <div className="rounded-xl bg-rose-50 p-3 text-center">
                  <p className="text-xl font-extrabold text-rose-700">{result.total - result.correct}</p>
                  <p className="text-[11px] font-semibold text-rose-700/80">Incorrect</p>
                </div>
                <div className="rounded-xl bg-violet-50 p-3 text-center">
                  <p className="text-xl font-extrabold text-violet-700">{result.total}</p>
                  <p className="text-[11px] font-semibold text-violet-700/80">Total</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 border-t border-violet-100 pt-5">
            <button
              type="button"
              onClick={() => void startQuiz()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-200 transition hover:brightness-105 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              Try another quiz
            </button>
            <button
              type="button"
              onClick={resetToSetup}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-semibold text-violet-700 shadow-sm transition hover:bg-violet-50"
            >
              <ClipboardList className="h-4 w-4" />
              Change subject or difficulty
            </button>
            <Link
              to="/progress"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <BarChart3 className="h-4 w-4" />
              View progress
            </Link>
            <Link
              to={`/chatbot?subject=${encodeURIComponent(result.subject)}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <Bot className="h-4 w-4" />
              Ask the AI Tutor
            </Link>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-bold text-slate-900">Review answers & explanations</h2>
          <div className="space-y-3">
            {questions.map((q, i) => {
              const given = answers[i]
              const isCorrect = given === q.answer
              return (
                <article key={q.id} className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        isCorrect ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                      }`}
                    >
                      {isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold leading-relaxed text-slate-900">
                        {i + 1}. {q.question}
                      </p>
                      <div className="mt-3 space-y-1.5">
                        {q.options.map((opt, idx) => {
                          const correct = idx === q.answer
                          const chosen = idx === given
                          return (
                            <div
                              key={idx}
                              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm ${
                                correct
                                  ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-800'
                                  : chosen
                                    ? 'border-rose-300 bg-rose-50 text-rose-700 line-through'
                                    : 'border-slate-100 bg-slate-50/60 text-slate-600'
                              }`}
                            >
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white text-[10px] font-bold text-slate-600 shadow-sm">
                                {OPTION_LABELS[idx]}
                              </span>
                              <span className="min-w-0 flex-1">{opt}</span>
                              {correct && (
                                <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                                  Correct answer
                                </span>
                              )}
                              {chosen && !correct && (
                                <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-rose-600">
                                  Your answer
                                </span>
                              )}
                            </div>
                          )
                        })}
                      </div>
                      {given === null && (
                        <p className="mt-2 text-xs font-medium text-amber-600">You did not answer this question.</p>
                      )}
                      <div className="mt-3 rounded-xl bg-violet-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 sm:text-[13px]">
                        <span className="font-bold text-violet-800">Explanation: </span>
                        {q.explanation}
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      </div>
    )
  }

  return null
}
