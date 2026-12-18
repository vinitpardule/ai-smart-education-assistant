import { Link } from 'react-router-dom'
import { ArrowRight, Bot, CheckCircle2 } from 'lucide-react'
import { SUBJECTS } from '../lib/subjects'

export default function Subjects() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">Subjects</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Choose a subject to start learning with the Smart AI Tutor. The tutor will be pre-set to that
          subject and ready for your questions.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {SUBJECTS.map((s) => (
          <article
            key={s.name}
            className="flex flex-col rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-100"
          >
            <div className="flex items-start gap-3">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl text-white shadow-md ${s.gradient}`}
              >
                <span>{s.emoji}</span>
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">{s.name}</h2>
                <p className={`text-xs font-semibold ${s.text}`}>{s.tagline}</p>
              </div>
            </div>

            <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{s.description}</p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {s.topics.map((t) => (
                <span
                  key={t}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${s.soft} ${s.text}`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {t}
                </span>
              ))}
            </div>

            <Link
              to={`/chatbot?subject=${encodeURIComponent(s.name)}`}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-200 transition hover:brightness-105"
            >
              <Bot className="h-4 w-4" />
              Start Learning
              <ArrowRight className="h-4 w-4" />
            </Link>
          </article>
        ))}

        <article className="flex flex-col justify-between rounded-2xl border border-dashed border-violet-200 bg-gradient-to-br from-violet-50 to-blue-50 p-5">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
              🌍
            </div>
            <h2 className="mt-3 text-base font-bold text-slate-900">Why this matters</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Every subject is free, self-paced and available 24/7 — supporting UN SDG 4: inclusive,
              equitable quality education and lifelong learning for all.
            </p>
          </div>
          <Link
            to="/about"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50"
          >
            About SDG 4
            <ArrowRight className="h-4 w-4" />
          </Link>
        </article>
      </div>
    </div>
  )
}
