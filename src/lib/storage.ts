import { useEffect, useState } from 'react'
import type {
  ActivityItem,
  ChatSession,
  ChatMessage,
  QuizResult,
  SubjectName,
} from './types'

const KEYS = {
  quizzes: 'asea.quizzes.v1',
  activity: 'asea.activity.v1',
  sessions: 'asea.sessions.v1',
  activeSession: 'asea.activeSession.v1',
} as const

const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((fn) => fn())
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  window.addEventListener('storage', fn)
  return () => {
    listeners.delete(fn)
    window.removeEventListener('storage', fn)
  }
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full or disabled: keep the in-memory UI working
  }
  emit()
}

export function uid(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 8)
  return `${prefix}-${Date.now().toString(36)}-${rand}`
}

/* ----------------------------- reactive hook ----------------------------- */

export function useStored<T>(key: string, fallback: T): T {
  const [value, setValue] = useState<T>(() => readJSON(key, fallback))
  useEffect(() => {
    const refresh = () => setValue(readJSON(key, fallback))
    refresh()
    return subscribe(refresh)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return value
}

/* -------------------------------- quizzes -------------------------------- */

export function getQuizzes(): QuizResult[] {
  return readJSON<QuizResult[]>(KEYS.quizzes, [])
}

export function useQuizzes(): QuizResult[] {
  return useStored<QuizResult[]>(KEYS.quizzes, [])
}

export function addQuizResult(result: QuizResult) {
  const list = getQuizzes()
  writeJSON(KEYS.quizzes, [result, ...list].slice(0, 200))
}

export function clearAllProgress() {
  writeJSON(KEYS.quizzes, [])
  writeJSON(KEYS.activity, [])
  emit()
}

/* ------------------------------- activity ------------------------------- */

export function getActivity(): ActivityItem[] {
  return readJSON<ActivityItem[]>(KEYS.activity, [])
}

export function useActivity(): ActivityItem[] {
  return useStored<ActivityItem[]>(KEYS.activity, [])
}

export function addActivity(item: Omit<ActivityItem, 'id' | 'ts'> & { ts?: string }) {
  const list = getActivity()
  const next: ActivityItem = {
    id: uid('act'),
    ts: item.ts || new Date().toISOString(),
    type: item.type,
    text: item.text,
    detail: item.detail,
  }
  writeJSON(KEYS.activity, [next, ...list].slice(0, 100))
}

/* ------------------------------- chat ------------------------------- */

export function getSessions(): ChatSession[] {
  return readJSON<ChatSession[]>(KEYS.sessions, [])
}

export function useSessions(): ChatSession[] {
  return useStored<ChatSession[]>(KEYS.sessions, [])
}

export function useActiveSessionId(): string {
  return useStored<string>(KEYS.activeSession, '')
}

export function getActiveSessionId(): string {
  return readJSON<string>(KEYS.activeSession, '')
}

export function saveSessions(sessions: ChatSession[]) {
  writeJSON(KEYS.sessions, sessions.slice(0, 50))
}

export function setActiveSessionId(id: string) {
  writeJSON(KEYS.activeSession, id)
}

export function createSession(subject: SubjectName): ChatSession {
  const now = new Date().toISOString()
  const session: ChatSession = {
    id: uid('chat'),
    title: 'New conversation',
    subject,
    messages: [],
    createdAt: now,
    updatedAt: now,
  }
  const sessions = getSessions()
  saveSessions([session, ...sessions])
  setActiveSessionId(session.id)
  return session
}

export function updateSession(id: string, patch: Partial<ChatSession>) {
  const sessions = getSessions()
  const next = sessions.map((s) =>
    s.id === id ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s,
  )
  saveSessions(next)
}

export function deleteSession(id: string) {
  const sessions = getSessions().filter((s) => s.id !== id)
  saveSessions(sessions)
  if (readJSON<string>(KEYS.activeSession, '') === id) {
    setActiveSessionId(sessions[0]?.id || '')
  } else {
    emit()
  }
}

export function appendMessage(sessionId: string, message: ChatMessage) {
  const sessions = getSessions()
  const next = sessions.map((s) => {
    if (s.id !== sessionId) return s
    const messages = [...s.messages, message]
    let title = s.title
    if (title === 'New conversation') {
      const firstUser = messages.find((m) => m.role === 'user')
      if (firstUser) {
        const clean = firstUser.content.replace(/\s+/g, ' ').trim()
        title = clean.length > 42 ? clean.slice(0, 42) + '…' : clean
      }
    }
    return { ...s, title, messages, updatedAt: new Date().toISOString() }
  })
  saveSessions(next)
}

export function clearSessionMessages(sessionId: string) {
  const sessions = getSessions()
  const next = sessions.map((s) =>
    s.id === sessionId
      ? { ...s, messages: [], title: 'New conversation', updatedAt: new Date().toISOString() }
      : s,
  )
  saveSessions(next)
}
