import { Link } from 'react-router-dom'
import {
  Bot,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  Rocket,
  Scale,
  School,
  Target,
  Users,
} from 'lucide-react'

const PROBLEMS = [
  {
    icon: Users,
    title: 'Limited personalized learning support',
    body: 'Large classrooms make it hard for teachers to give every student one-to-one attention. Students who fall behind often stay behind.',
  },
  {
    icon: Lightbulb,
    title: 'Difficulty understanding subjects',
    body: 'Textbooks and lectures move at one pace. Abstract topics like algebra or programming need patient, step-by-step explanations with examples.',
  },
  {
    icon: Scale,
    title: 'Lack of affordable assistance',
    body: 'Private tutoring is expensive. Many learners — especially in low-income communities — cannot afford extra academic help.',
  },
  {
    icon: Rocket,
    title: 'Limited self-paced learning',
    body: 'Students need to study anytime and at their own speed, without waiting for the next class or depending on fixed timetables.',
  },
]

const SOLUTIONS = [
  {
    icon: Bot,
    title: '24/7 Smart AI Tutor',
    body: 'A free tutor that explains any topic simply, with step-by-step working, examples and encouragement to learn independently.',
  },
  {
    icon: BookOpen,
    title: 'All subjects in one place',
    body: 'Mathematics, Science, English, Computer Science and General Knowledge — each with a tailored starting point.',
  },
  {
    icon: ClipboardList,
    title: 'Personalized practice quizzes',
    body: 'Choose subject, difficulty and length; get instant scoring plus a short explanation for every question to learn from mistakes.',
  },
  {
    icon: Target,
    title: 'Progress tracking',
    body: 'Every quiz is saved in the browser, so learners can see total quizzes, average scores and subject-wise performance improve over time.',
  },
]

const TARGETS = [
  ['Target 4.1', 'Ensure that all learners complete free, equitable and quality primary and secondary education'],
  ['Target 4.3', 'Ensure equal access for all to affordable and quality technical, vocational and higher education'],
  ['Target 4.4', 'Increase the number of people with relevant skills for employment and entrepreneurship'],
  ['Target 4.5', 'Eliminate disparities in education and ensure equal access for vulnerable groups'],
  ['Target 4.c', 'Increase the supply of qualified teachers, including through international cooperation'],
]

export default function About() {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 p-6 text-white shadow-xl shadow-violet-200/60 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur">
            <Globe2 className="h-3.5 w-3.5" />
            United Nations Sustainable Development Goal 4
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            SDG 4 — Quality Education
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-blue-50 sm:text-[15px]">
            <strong className="text-white">“Ensure inclusive and equitable quality education and promote
            lifelong learning opportunities for all.”</strong>{' '}
            Adopted by all UN member states in 2015 as part of the 2030 Agenda, SDG 4 is the foundation
            of a fairer, healthier and more prosperous world.
          </p>
        </div>
      </section>

      {/* What & why */}
      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <GraduationCap className="h-5 w-5" />
            </span>
            <h2 className="text-base font-bold text-slate-900">What is SDG 4?</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Quality Education (SDG 4) is one of the 17 Sustainable Development Goals agreed by the United
            Nations in 2015. Its aim: every learner — regardless of gender, income, disability or location —
            gets an education that builds knowledge and skills, and can keep learning throughout life.
          </p>
          <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
              Free, equitable and quality primary and secondary education for all
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
              Equal access to technical, vocational and higher education
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
              Lifelong learning opportunities for everyone
            </li>
          </ul>
        </article>

        <article className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <HeartHandshake className="h-5 w-5" />
            </span>
            <h2 className="text-base font-bold text-slate-900">Why quality education matters</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Education is one of the most powerful drivers of positive change:
          </p>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
              <span><strong className="text-slate-800">Breaks the cycle of poverty</strong> — educated people earn more and find better opportunities.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
              <span><strong className="text-slate-800">Improves health</strong> — learners understand hygiene, nutrition and health decisions better.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
              <span><strong className="text-slate-800">Advances equality</strong> — especially for girls and marginalised communities.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
              <span><strong className="text-slate-800">Builds a skilled workforce</strong> — driving innovation, jobs and economic growth.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
              <span><strong className="text-slate-800">Strengthens society</strong> — informed citizens participate in democracy and live in peace.</span>
            </li>
          </ul>
        </article>
      </section>

      {/* Problems addressed */}
      <section>
        <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
          Problems SDG 4 addresses — and where this app fits
        </h2>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">
          Even with rising enrolment, many students struggle without help. These four gaps are exactly what
          the AI Smart Education Assistant was designed to reduce:
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {PROBLEMS.map(({ icon: Icon, title, body }) => (
            <article key={title} className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 text-sm font-bold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* How this app helps */}
      <section className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-blue-50 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900">
          <School className="h-5 w-5 text-violet-600" />
          How the AI Smart Education Assistant helps
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {SOLUTIONS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-xl border border-white bg-white/80 p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 text-white">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-bold text-slate-900">{title}</h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/subjects"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-200 transition hover:brightness-105"
          >
            <BookOpen className="h-4 w-4" />
            Start learning now
          </Link>
          <Link
            to="/chatbot"
            className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50"
          >
            <Bot className="h-4 w-4" />
            Meet the Smart AI Tutor
          </Link>
        </div>
      </section>

      {/* Key targets */}
      <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Key SDG 4 targets (2030 Agenda)</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {TARGETS.map(([code, text]) => (
            <li key={code} className="flex items-start gap-2.5 rounded-xl bg-slate-50/70 px-3 py-2.5 text-sm">
              <span className="shrink-0 rounded-md bg-violet-100 px-1.5 py-0.5 text-[11px] font-bold text-violet-700">
                {code}
              </span>
              <span className="text-slate-600">{text}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
          Sources: United Nations 2030 Agenda for Sustainable Development (2015) and UNESCO SDG 4
          framework. This app is an educational capstone prototype and is not affiliated with the UN.
        </p>
      </section>
    </div>
  )
}
