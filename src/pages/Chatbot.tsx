import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Bot,
  Eraser,
  History,
  Info,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react'
import Markdown from '../components/Markdown'
import { sendChat } from '../lib/api'
import type { AiStatus, ChatSession, SubjectName } from '../lib/types'
import { SUBJECTS, SUBJECT_NAMES, getSubjectMeta } from '../lib/subjects'
import {
  addActivity,
  appendMessage,
  clearSessionMessages,
  createSession,
  deleteSession,
  getActiveSessionId,
  getSessions,
  setActiveSessionId,
  uid,
  updateSession,
  useActiveSessionId,
  useSessions,
} from '../lib/storage'
import { timeAgo } from '../lib/format'
import { useAiStatus } from '../lib/useAiStatus'

export default function Chatbot() {
  const sessions = useSessions()
  const activeId = useActiveSessionId()
  const { status } = useAiStatus()
  const [searchParams, setSearchParams] = useSearchParams()

  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastFailed, setLastFailed] = useState<string | null>(null)
  const [historyOpen, setHistoryOpen] = useState(false)

  const bottomRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)

  const active: ChatSession | undefined = sessions.find((s) => s.id === activeId)
  const subject: SubjectName = active?.subject ?? 'General Knowledge'
  const meta = getSubjectMeta(subject)

  /* Ensure there is an active session, and honour ?subject= from Subjects page */
  useEffect(() => {
    const q = searchParams.get('subject')
    const sessionsNow = getSessions()
    let current = sessionsNow.find((s) => s.id === getActiveSessionId())
    if (!current) current = sessionsNow[0]

    if (q && (SUBJECT_NAMES as string[]).includes(q)) {
      const subj = q as SubjectName
      if (!current) {
        createSession(subj)
      } else if (current.messages.length === 0) {
        updateSession(current.id, { subject: subj })
        setActiveSessionId(current.id)
      } else if (current.subject !== subj) {
        createSession(subj)
      } else {
        setActiveSessionId(current.id)
      }
      addActivity({ type: 'study', text: `Started learning ${subj} with the AI Tutor` })
      setSearchParams({}, { replace: true })
      return
    }
    if (!current) createSession('General Knowledge')
  }, [searchParams, setSearchParams])

  /* Keep the newest message in view */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [active?.messages.length, sending])

  const sortedSessions = useMemo(
    () => [...sessions].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)),
    [sessions],
  )

  const ensureActive = (): ChatSession | null => {
    const fresh = getSessions()
    const current = fresh.find((s) => s.id === activeId) ?? fresh[0]
    if (current) {
      if (current.id !== activeId) setActiveSessionId(current.id)
      return current
    }
    return createSession(subject)
  }

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim()
    if (!text || sending) return
    const session = ensureActive()
    if (!session) return

    setError(null)
    setLastFailed(null)
    setInput('')
    const userMsg = {
      id: uid('msg'),
      role: 'user' as const,
      content: text,
      ts: new Date().toISOString(),
    }
    appendMessage(session.id, userMsg)
    setSending(true)

    try {
      // Read the freshest history from localStorage (includes the new message)
      const fresh = getSessions().find((s) => s.id === session.id)
      const history = (fresh?.messages ?? [userMsg]).map((m) => ({ role: m.role, content: m.content }))
      const res = await sendChat(session.subject, history)
      appendMessage(session.id, {
        id: uid('msg'),
        role: 'assistant',
        content: res.reply,
        ts: new Date().toISOString(),
        mode: res.mode,
      })
      const short = text.length > 60 ? text.slice(0, 60) + '…' : text
      addActivity({
        type: 'chat',
        text: `Asked the Smart AI Tutor a ${session.subject} question`,
        detail: `“${short}”`,
      })
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error'
      setError(msg)
      setLastFailed(text)
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void handleSend()
    }
  }

  const handleNewConversation = () => {
    setError(null)
    setLastFailed(null)
    createSession(subject)
    setInput('')
    setHistoryOpen(false)
    inputRef.current?.focus()
  }

  const handleClearChat = () => {
    if (!active) return
    setError(null)
    setLastFailed(null)
    clearSessionMessages(active.id)
  }

  const handleDeleteSession = (id: string) => {
    deleteSession(id)
    setHistoryOpen(false)
  }

  const handleSubjectChange = (value: SubjectName) => {
    if (!active) {
      createSession(value)
      return
    }
    updateSession(active.id, { subject: value })
  }

  const live = Boolean(status?.aiConfigured)
  const suggestions = getSubjectMeta(subject).suggestions

  return (
    <div className="flex h-[calc(100dvh-7.25rem)] min-h-[560px] flex-col lg:h-[calc(100dvh-4rem)]">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Smart AI Tutor
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Ask any academic question — get clear, step-by-step explanations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ModeBadge status={status} />
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-semibold text-violet-700 shadow-sm transition hover:bg-violet-50 lg:hidden"
          >
            <History className="h-4 w-4" />
            History ({sessions.length})
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 gap-4">
        {/* Session history panel (desktop) */}
        <aside className="hidden w-64 shrink-0 flex-col rounded-2xl border border-violet-100 bg-white p-3 shadow-sm lg:flex">
          <button
            type="button"
            onClick={handleNewConversation}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-200 transition hover:brightness-105"
          >
            <MessageSquarePlus className="h-4 w-4" />
            New conversation
          </button>
          <p className="mt-4 px-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">
            Chat history
          </p>
          <div className="mt-2 min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
            {sortedSessions.length === 0 && (
              <p className="px-1 py-2 text-xs text-slate-400">No conversations yet.</p>
            )}
            {sortedSessions.map((s) => (
              <SessionRow
                key={s.id}
                session={s}
                active={s.id === activeId}
                onSelect={() => {
                  setActiveSessionId(s.id)
                  setError(null)
                  setLastFailed(null)
                }}
                onDelete={() => handleDeleteSession(s.id)}
              />
            ))}
          </div>
        </aside>

        {/* Chat panel */}
        <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 border-b border-violet-100 bg-gradient-to-r from-violet-50/70 to-blue-50/70 px-3 py-2.5 sm:px-4">
            <label htmlFor="chat-subject" className="text-xs font-semibold text-slate-600">
              Subject
            </label>
            <select
              id="chat-subject"
              value={subject}
              onChange={(e) => handleSubjectChange(e.target.value as SubjectName)}
              className="rounded-lg border border-violet-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-200"
            >
              {SUBJECTS.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.emoji} {s.name}
                </option>
              ))}
            </select>
            <span className="hidden items-center gap-1 rounded-lg bg-white/70 px-2 py-1 text-[11px] font-medium text-violet-700 sm:inline-flex">
              {meta.tagline}
            </span>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleClearChat}
                disabled={!active || active.messages.length === 0 || sending}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear chat
              </button>
              <button
                type="button"
                onClick={handleNewConversation}
                disabled={sending}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-violet-700 shadow-sm transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New conversation</span>
                <span className="sm:hidden">New</span>
              </button>
            </div>
          </div>

          {/* Demo notice */}
          {status && !live && (
            <div className="flex items-start gap-2 border-b border-amber-100 bg-amber-50 px-4 py-2 text-[11px] leading-relaxed text-amber-800">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                <strong>Demo Mode:</strong> no Gemini API key is configured on the server, so replies come
                from the built-in educational fallback assistant. Add <code className="rounded bg-amber-100 px-1">GEMINI_API_KEY</code> to
                the server environment to enable live AI answers.
              </span>
            </div>
          )}

          {/* Messages */}
          <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-5">
            {!active || active.messages.length === 0 ? (
              <div className="mx-auto flex min-h-full max-w-lg flex-col items-center justify-center py-4 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-lg shadow-violet-200">
                  <Bot className="h-7 w-7" />
                </div>
                <h2 className="mt-4 text-lg font-extrabold text-slate-900">
                  Hi! I'm your Smart AI Tutor
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  I explain topics simply, give step-by-step solutions and examples, and help you learn{' '}
                  <span className="font-semibold text-violet-700">{subject}</span> at your own pace. What
                  would you like to understand today?
                </p>
                <div className="mt-5 flex w-full flex-wrap justify-center gap-2">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => void handleSend(s)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50/70 px-3 py-1.5 text-xs font-semibold text-violet-700 transition hover:border-violet-300 hover:bg-violet-100"
                    >
                      <Sparkles className="h-3 w-3" />
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-4">
                {active.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex animate-fade-up gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {m.role === 'assistant' && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-sm">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 shadow-sm sm:max-w-[78%] ${
                        m.role === 'user'
                          ? 'rounded-br-md bg-gradient-to-br from-blue-600 to-violet-600 text-white'
                          : 'rounded-bl-md border border-violet-100 bg-white text-slate-700'
                      }`}
                    >
                      {m.role === 'user' ? (
                        <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.content}</p>
                      ) : (
                        <>
                          <Markdown text={m.content} />
                          <p className="mt-2 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                            <Sparkles className="h-3 w-3" />
                            Smart AI Tutor · {m.mode === 'ai' ? 'Gemini AI' : 'Demo Mode'}
                          </p>
                        </>
                      )}
                    </div>
                    {m.role === 'user' && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                ))}

                {sending && (
                  <div className="flex animate-fade-up gap-2.5">
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-sm">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="rounded-2xl rounded-bl-md border border-violet-100 bg-white px-4 py-3 shadow-sm">
                      <div className="flex items-center gap-2">
                        <span className="dot-typing flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-violet-500" />
                          <span className="h-2 w-2 rounded-full bg-violet-500" />
                          <span className="h-2 w-2 rounded-full bg-violet-500" />
                        </span>
                        <span className="text-xs font-medium text-slate-500">Tutor is thinking…</span>
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="ml-10 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    <p className="font-semibold">The AI Tutor could not answer that question.</p>
                    <p className="mt-1 text-xs leading-relaxed">{error}</p>
                    {lastFailed && (
                      <button
                        type="button"
                        onClick={() => void handleSend(lastFailed)}
                        className="mt-2 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Try again
                      </button>
                    )}
                  </div>
                )}
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="border-t border-violet-100 bg-white px-3 py-3 sm:px-4">
            <div className="mx-auto flex max-w-3xl items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                placeholder={`Ask about ${subject}…`}
                aria-label="Message the Smart AI Tutor"
                className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-violet-200 bg-violet-50/40 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-200"
              />
              <button
                type="button"
                onClick={() => void handleSend()}
                disabled={!input.trim() || sending}
                aria-label="Send message"
                className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 text-sm font-bold text-white shadow-md shadow-violet-200 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
            <p className="mx-auto mt-2 max-w-3xl text-center text-[10px] text-slate-400">
              Smart AI Tutor explains and guides — always check important facts and try practice questions
              yourself.
            </p>
          </div>
        </section>
      </div>

      {/* Mobile history drawer */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden" role="dialog" aria-label="Chat history">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setHistoryOpen(false)} />
          <div className="relative flex h-full w-80 max-w-[85vw] flex-col bg-white p-3 shadow-xl">
            <div className="flex items-center justify-between px-1 pb-2">
              <p className="text-sm font-bold text-slate-900">Chat history</p>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                aria-label="Close history"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-violet-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleNewConversation}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-2.5 text-sm font-bold text-white shadow-md"
            >
              <MessageSquarePlus className="h-4 w-4" />
              New conversation
            </button>
            <div className="mt-3 min-h-0 flex-1 space-y-1.5 overflow-y-auto">
              {sortedSessions.map((s) => (
                <SessionRow
                  key={s.id}
                  session={s}
                  active={s.id === activeId}
                  onSelect={() => {
                    setActiveSessionId(s.id)
                    setHistoryOpen(false)
                    setError(null)
                  }}
                  onDelete={() => handleDeleteSession(s.id)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ModeBadge({ status }: { status: AiStatus | null }) {
  if (!status) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-500">
        Checking AI status…
      </span>
    )
  }
  if (status.aiConfigured) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Live AI · {status.model}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-700">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      Demo Mode · no API key
    </span>
  )
}

function SessionRow({
  session,
  active,
  onSelect,
  onDelete,
}: {
  session: ChatSession
  active: boolean
  onSelect: () => void
  onDelete: () => void
}) {
  const meta = getSubjectMeta(session.subject)
  return (
    <div
      className={`group flex items-center gap-1 rounded-xl border px-2.5 py-2 transition ${
        active ? 'border-violet-300 bg-violet-50' : 'border-transparent hover:bg-slate-50'
      }`}
    >
      <button type="button" onClick={onSelect} className="min-w-0 flex-1 text-left">
        <p className={`truncate text-xs font-semibold ${active ? 'text-violet-800' : 'text-slate-700'}`}>
          {session.title}
        </p>
        <p className="mt-0.5 truncate text-[10px] text-slate-400">
          {meta.emoji} {session.subject} · {session.messages.length} msg{session.messages.length === 1 ? '' : 's'} · {timeAgo(session.updatedAt)}
        </p>
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onDelete()
        }}
        aria-label={`Delete conversation "${session.title}"`}
        title="Delete conversation"
        className="rounded-lg p-1.5 text-slate-300 opacity-80 transition hover:bg-rose-50 hover:text-rose-500 hover:opacity-100 focus:opacity-100"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
