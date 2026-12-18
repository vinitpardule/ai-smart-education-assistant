import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  BarChart3,
  ClipboardList,
  RotateCcw,
  Target,
  TrendingUp,
} from 'lucide-react'
import { clearAllProgress, useQuizzes } from '../lib/storage'
import { SUBJECTS, getSubjectMeta } from '../lib/subjects'
import { formatDateTime } from '../lib/format'

export default function Progress() {
  const quizzes = useQuizzes()
  const [confirmReset, setConfirmReset] = useState(false)

  const stats = useMemo(() => {
    const total = quizzes.length
    const avg = total > 0 ? Math.round(quizzes.reduce((a, q) => a + q.score, 0) / total) : 0
    const best = total > 0 ? Math.max(...quizzes.map((q) => q.score)) : 0
    const questions = quizzes.reduce((a, q) => a + q.total, 0)
    const correct = quizzes.reduce((a, q) => a + q.correct, 0)
    return { total, avg, best, questions, correct }
  }, [quizzes])

  const bySubject = useMemo(() => {
    return SUBJECTS.map((s) => {
      const list = quizzes.filter((q) => q.subject === s.name)
      const attempts = list.length
      const avg = attempts > 0 ? Math.round(list.reduce((a, q) => a + q.score, 0) / attempts) : 0
      const best = attempts > 0 ? Math.max(...list.map((q) => q.score)) : 0
      return { meta: s, attempts, avg, best }
    })
  }, [quizzes])

  const recent = quizzes.slice(0, 12)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Student Progress
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Your real quiz results, saved in this browser. Take more quizzes to watch your progress grow.
          </p>
        </div>
        {quizzes.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset progress
          </button>
        )}
      </header>

      {confirmReset && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <p className="text-xs leading-relaxed sm:text-sm">
            This will delete all saved quiz results and activity from this browser. It cannot be undone.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                clearAllProgress()
                setConfirmReset(false)
              }}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Delete all progress
            </button>
          </div>
        </div>
      )}

      {/* Summary cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <ClipboardList className="h-5 w-5" />
          </span>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">{stats.total}</p>
          <p className="text-xs font-semibold text-slate-600">Quizzes completed</p>
        </div>
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
            <TrendingUp className="h-5 w-5" />
          </span>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {stats.total === 0 ? '—' : `${stats.avg}%`}
          </p>
          <p className="text-xs font-semibold text-slate-600">Average score</p>
        </div>
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <Award className="h-5 w-5" />
          </span>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {stats.total === 0 ? '—' : `${stats.best}%`}
          </p>
          <p className="text-xs font-semibold text-slate-600">Best score</p>
        </div>
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Target className="h-5 w-5" />
          </span>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {stats.total === 0 ? '—' : `${stats.correct}/${stats.questions}`}
          </p>
          <p className="text-xs font-semibold text-slate-600">Correct answers</p>
        </div>
      </section>

      {/* Subject-wise performance */}
      <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <BarChart3 className="h-4 w-4 text-violet-600" />
          Subject-wise performance
        </h2>
        <div className="mt-4 space-y-4">
          {bySubject.map(({ meta, attempts, avg, best }) => (
            <div key={meta.name}>
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-2 font-semibold text-slate-800">
                  <span className="text-lg">{meta.emoji}</span>
                  {meta.name}
                </span>
                <span className="text-xs font-medium text-slate-500">
                  {attempts === 0 ? (
                    'No attempts yet'
                  ) : (
                    <>
                      {attempts} quiz{attempts === 1 ? '' : 'zes'} · avg{' '}
                      <span className="font-bold text-slate-700">{avg}%</span> · best {best}%
                    </>
                  )}
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full bg-gradient-to-r transition-all ${
                    avg >= 80
                      ? 'from-emerald-500 to-teal-500'
                      : avg >= 50
                        ? 'from-blue-500 to-violet-500'
                        : 'from-rose-400 to-rose-500'
                  }`}
                  style={{ width: `${attempts === 0 ? 0 : Math.max(avg, 4)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[11px] text-slate-400">
          Bars show your average score per subject. Focus more practice on subjects with lower bars.
        </p>
      </section>

      {/* Recent results */}
      <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Recent quiz results</h2>
        {recent.length === 0 ? (
          <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-violet-200 bg-violet-50/40 px-4 py-8 text-center">
            <ClipboardList className="h-8 w-8 text-violet-300" />
            <p className="mt-2 text-sm font-semibold text-slate-700">No quiz results yet</p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Complete a quiz in any subject and your score, correct answers and subject-wise performance
              will be tracked here automatically.
            </p>
            <Link
              to="/quiz"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-violet-200 hover:brightness-105"
            >
              Take your first quiz
            </Link>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-violet-100 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  <th className="pb-2 pr-3">Date</th>
                  <th className="pb-2 pr-3">Subject</th>
                  <th className="pb-2 pr-3">Difficulty</th>
                  <th className="pb-2 pr-3">Score</th>
                  <th className="pb-2 pr-3">Correct</th>
                  <th className="pb-2">Question source</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((q) => {
                  const meta = getSubjectMeta(q.subject)
                  return (
                    <tr key={q.id} className="border-b border-slate-50 last:border-0">
                      <td className="py-2.5 pr-3 text-xs text-slate-500">{formatDateTime(q.date)}</td>
                      <td className="py-2.5 pr-3 font-semibold text-slate-800">
                        {meta.emoji} {q.subject}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            q.difficulty === 'Easy'
                              ? 'bg-emerald-50 text-emerald-700'
                              : q.difficulty === 'Medium'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`rounded-lg px-2 py-0.5 text-xs font-bold ${
                            q.score >= 80
                              ? 'bg-emerald-100 text-emerald-700'
                              : q.score >= 50
                                ? 'bg-violet-100 text-violet-700'
                                : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {q.score}%
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-xs font-medium text-slate-600">
                        {q.correct}/{q.total}
                      </td>
                      <td className="py-2.5 text-xs text-slate-500">
                        {q.mode === 'ai' ? 'Gemini AI' : 'Sample bank (Demo)'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
