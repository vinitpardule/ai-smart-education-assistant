import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flame,
  MessageSquareText,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { useActivity, useQuizzes } from '../lib/storage'
import { SUBJECTS, getSubjectMeta } from '../lib/subjects'
import { greeting, localDayKey, timeAgo } from '../lib/format'
import { useAiStatus } from '../lib/useAiStatus'

export default function Dashboard() {
  const quizzes = useQuizzes()
  const activity = useActivity()
  const { status } = useAiStatus()

  const stats = useMemo(() => {
    const total = quizzes.length
    const avg = total > 0 ? Math.round(quizzes.reduce((a, q) => a + q.score, 0) / total) : 0
    const best = total > 0 ? Math.max(...quizzes.map((q) => q.score)) : 0
    const questions = quizzes.reduce((a, q) => a + q.total, 0)
    // Study streak: consecutive days (ending today or yesterday) with at least one quiz
    const days = new Set(quizzes.map((q) => localDayKey(new Date(q.date))))
    let streak = 0
    const cursor = new Date()
    if (!days.has(localDayKey(cursor))) cursor.setDate(cursor.getDate() - 1)
    while (days.has(localDayKey(cursor))) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    }
    return { total, avg, best, questions, streak }
  }, [quizzes])

  const week = useMemo(() => {
    const out: { label: string; key: string; count: number }[] = []
    const now = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      const key = localDayKey(d)
      const count = quizzes.filter((q) => localDayKey(new Date(q.date)) === key).length
      out.push({ label: d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 3), key, count })
    }
    return out
  }, [quizzes])

  const maxWeek = Math.max(1, ...week.map((w) => w.count))
  const recentActivity = activity.slice(0, 6)
  const recentQuizzes = quizzes.slice(0, 3)
  const live = Boolean(status?.aiConfigured)

  const activityIcon = (type: string) => {
    if (type === 'quiz') return <ClipboardList className="h-4 w-4" />
    if (type === 'chat') return <MessageSquareText className="h-4 w-4" />
    return <Sparkles className="h-4 w-4" />
  }
  const activityTint = (type: string) => {
    if (type === 'quiz') return 'bg-violet-100 text-violet-700'
    if (type === 'chat') return 'bg-blue-100 text-blue-700'
    return 'bg-emerald-100 text-emerald-700'
  }

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 p-6 text-white shadow-xl shadow-violet-200/60 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-fuchsia-400/20 blur-2xl" />
        <div className="relative">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            UN SDG 4 · Quality Education
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {greeting()}, Learner! 👋
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-50 sm:text-[15px]">
            Welcome to your <span className="font-semibold text-white">AI Smart Education Assistant</span> —
            your personal study companion. Ask the Smart AI Tutor your questions, practise with quizzes
            on five subjects, and watch your progress grow. Everything adapts to your own pace.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to="/chatbot"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50"
            >
              <Bot className="h-4 w-4" />
              Ask the AI Tutor
            </Link>
            <Link
              to="/quiz"
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white/25"
            >
              <ClipboardList className="h-4 w-4" />
              Take a Quiz
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-blue-50">
              <span className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-emerald-300' : 'bg-amber-300'}`} />
              {live ? 'Gemini API connected' : 'Demo Mode — demo assistant active'}
            </span>
          </div>
        </div>
      </section>

      {/* Stat cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Your learning statistics">
        <StatCard
          icon={<ClipboardList className="h-5 w-5" />}
          tint="bg-violet-100 text-violet-700"
          label="Quizzes completed"
          value={String(stats.total)}
          hint={stats.total === 0 ? 'Take your first quiz' : `Best score ${stats.best}%`}
        />
        <StatCard
          icon={<TrendingUp className="h-5 w-5" />}
          tint="bg-blue-100 text-blue-700"
          label="Average score"
          value={stats.total === 0 ? '—' : `${stats.avg}%`}
          hint={stats.total === 0 ? 'No attempts yet' : `Across ${stats.total} quiz${stats.total === 1 ? '' : 'zes'}`}
        />
        <StatCard
          icon={<Target className="h-5 w-5" />}
          tint="bg-emerald-100 text-emerald-700"
          label="Questions answered"
          value={String(stats.questions)}
          hint="From completed quizzes"
        />
        <StatCard
          icon={<Flame className="h-5 w-5" />}
          tint="bg-amber-100 text-amber-700"
          label="Study streak"
          value={`${stats.streak} day${stats.streak === 1 ? '' : 's'}`}
          hint={stats.streak === 0 ? 'Start a quiz today' : 'Keep it going!'}
        />
      </section>

      {/* Quick access */}
      <section className="grid gap-4 md:grid-cols-2">
        <Link
          to="/chatbot"
          className="group relative overflow-hidden rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-md shadow-violet-200">
              <Bot className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">Smart AI Tutor</h2>
                <ArrowRight className="h-4 w-4 text-violet-500 transition group-hover:translate-x-1" />
              </div>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Ask any academic question and get clear, step-by-step explanations with examples — for
                Mathematics, Science, English, Computer Science and General Knowledge.
              </p>
              <p className="mt-2 text-xs font-semibold text-violet-600">
                {live ? `Live AI ready · ${status?.model}` : 'Demo fallback active · ready to help'}
              </p>
            </div>
          </div>
        </Link>

        <Link
          to="/quiz"
          className="group relative overflow-hidden rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-md shadow-fuchsia-200">
              <ClipboardList className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">Practice Quiz</h2>
                <ArrowRight className="h-4 w-4 text-violet-500 transition group-hover:translate-x-1" />
              </div>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Test your understanding with 5 or 10 multiple-choice questions. Choose a subject and
                difficulty, then get instant scores and short explanations for every answer.
              </p>
              <p className="mt-2 text-xs font-semibold text-violet-600">
                {stats.total === 0 ? 'No quizzes yet — start one now' : `Last: ${recentQuizzes[0]?.subject} · ${recentQuizzes[0]?.score}%`}
              </p>
            </div>
          </div>
        </Link>
      </section>

      {/* Subjects + activity */}
      <section className="grid gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Available learning subjects</h2>
            <Link to="/subjects" className="text-xs font-semibold text-violet-600 hover:text-violet-800">
              View all →
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {SUBJECTS.map((s) => (
              <Link
                key={s.name}
                to={`/chatbot?subject=${encodeURIComponent(s.name)}`}
                className="group flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3 transition hover:border-violet-200 hover:bg-violet-50"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-lg ${s.gradient} shadow-sm`}
                >
                  <span>{s.emoji}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-800 group-hover:text-violet-700">
                    {s.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">{s.tagline}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-500" />
              </Link>
            ))}
            <Link
              to="/about"
              className="flex items-center gap-3 rounded-xl border border-dashed border-violet-200 bg-violet-50/40 p-3 transition hover:bg-violet-50"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-lg">
                🌍
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-violet-800">About SDG 4</p>
                <p className="truncate text-[11px] text-violet-600">Why quality education matters</p>
              </div>
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Learning activity</h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <Clock className="h-3 w-3" /> Last 7 days
            </span>
          </div>
          {stats.total === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-violet-200 bg-violet-50/40 px-4 py-6 text-center">
              <BarChart3 className="h-7 w-7 text-violet-300" />
              <p className="mt-2 text-sm font-semibold text-slate-700">No activity yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Complete a quiz and your daily activity will appear here.
              </p>
              <Link
                to="/quiz"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-700"
              >
                Start a quiz <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          ) : (
            <div className="mt-5 flex h-36 items-end justify-between gap-2" aria-label="Quizzes completed per day over the last 7 days">
              {week.map((w) => (
                <div key={w.key} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-slate-500">{w.count > 0 ? w.count : ''}</span>
                  <div className="flex h-24 w-full items-end justify-center">
                    <div
                      className={`w-full max-w-7 rounded-t-lg transition-all ${
                        w.count > 0
                          ? 'bg-gradient-to-t from-blue-500 to-violet-500'
                          : 'bg-violet-50'
                      }`}
                      style={{ height: `${Math.max(w.count > 0 ? 14 : 6, (w.count / maxWeek) * 100)}%` }}
                      title={`${w.key}: ${w.count} quiz${w.count === 1 ? '' : 'zes'}`}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-slate-400">{w.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recent activity */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Recent activity</h2>
          {recentActivity.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
              Your recent quizzes, questions to the AI Tutor and study sessions will show up here.
            </div>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {recentActivity.map((a) => (
                <li key={a.id} className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${activityTint(a.type)}`}>
                    {activityIcon(a.type)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-800">{a.text}</p>
                    {a.detail && <p className="text-xs text-slate-500">{a.detail}</p>}
                  </div>
                  <span className="shrink-0 whitespace-nowrap text-[11px] text-slate-400">{timeAgo(a.ts)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent quiz results</h2>
            <Link to="/progress" className="text-xs font-semibold text-violet-600 hover:text-violet-800">
              Full progress →
            </Link>
          </div>
          {recentQuizzes.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
              No quiz results yet. Try a quiz and see your score and explanations here.
            </div>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {recentQuizzes.map((q) => {
                const meta = getSubjectMeta(q.subject)
                return (
                  <li key={q.id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-lg shadow-sm">{meta.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">{q.subject}</p>
                      <p className="text-[11px] text-slate-500">
                        {q.difficulty} · {q.correct}/{q.total} correct · {timeAgo(q.date)}
                      </p>
                    </div>
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                        q.score >= 80
                          ? 'bg-emerald-100 text-emerald-700'
                          : q.score >= 50
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {q.score}%
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
          {stats.total > 0 && (
            <p className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              Stats come from quizzes saved in this browser (localStorage).
            </p>
          )}
        </div>
      </section>
    </div>
  )
}

function StatCard({
  icon,
  tint,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode
  tint: string
  label: string
  value: string
  hint: string
}) {
  return (
    <div className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}>{icon}</span>
      </div>
      <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">{value}</p>
      <p className="text-xs font-semibold text-slate-600">{label}</p>
      <p className="mt-0.5 text-[11px] text-slate-400">{hint}</p>
    </div>
  )
}
