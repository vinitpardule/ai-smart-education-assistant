import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  BarChart3,
  BookOpen,
  Bot,
  ClipboardList,
  Globe2,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Sparkles,
  X,
} from 'lucide-react'
import { useAiStatus } from '../lib/useAiStatus'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/chatbot', label: 'AI Chatbot', icon: Bot },
  { to: '/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/quiz', label: 'Quiz', icon: ClipboardList },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
  { to: '/about', label: 'About SDG 4', icon: Globe2 },
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { status } = useAiStatus()

  const live = Boolean(status?.aiConfigured)

  return (
    <div className="min-h-screen bg-[#f8f7ff] text-slate-800">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-violet-100 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-slate-900">AI Smart Education Assistant</p>
            <p className="text-[11px] font-medium text-violet-600">Learn Smarter, Grow Better.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open navigation menu"
          className="rounded-xl border border-violet-100 bg-white p-2 text-slate-700 shadow-sm transition hover:bg-violet-50"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-violet-100 bg-white transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 pb-4 pt-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-md shadow-violet-200">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div className="leading-tight">
              <p className="text-[15px] font-extrabold tracking-tight text-slate-900">
                AI Smart Education
              </p>
              <p className="text-[15px] font-extrabold tracking-tight text-slate-900">Assistant</p>
              <p className="mt-0.5 text-[11px] font-semibold text-violet-600">
                Learn Smarter, Grow Better.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-violet-50 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-3 flex-1 space-y-1 overflow-y-auto px-3" aria-label="Main navigation">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-violet-200'
                    : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                }`
              }
            >
              <Icon className="h-[18px] w-[18px]" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="m-3 rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-blue-50 p-4">
          <div className="flex items-center gap-2">
            <span
              className={`relative flex h-2.5 w-2.5 ${
                live ? 'text-emerald-500' : 'text-amber-500'
              }`}
            >
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${
                  live ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                  live ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
            </span>
            <p className="text-xs font-bold text-slate-800">
              {live ? 'AI Tutor: Live Gemini API' : 'AI Tutor: Demo Mode'}
            </p>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
            {live
              ? `Connected to ${status?.model}. Answers are generated live.`
              : 'No API key configured — answers come from the built-in educational fallback and sample quiz bank.'}
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-violet-700">
            <Sparkles className="h-3.5 w-3.5" />
            UN SDG 4 · Quality Education
          </div>
        </div>
      </aside>

      <main className="lg:pl-72">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
