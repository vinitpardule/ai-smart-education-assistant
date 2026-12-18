import type { AiStatus, ChatMessage, Difficulty, QuizQuestion, SubjectName } from './types'

async function parseError(resp: Response): Promise<string> {
  try {
    const data = await resp.json()
    return data?.detail || data?.error || `Request failed (${resp.status})`
  } catch {
    return `Request failed (${resp.status})`
  }
}

export async function fetchStatus(): Promise<AiStatus> {
  const resp = await fetch('/api/status')
  if (!resp.ok) throw new Error(await parseError(resp))
  return (await resp.json()) as AiStatus
}

export async function sendChat(
  subject: SubjectName,
  messages: Pick<ChatMessage, 'role' | 'content'>[],
): Promise<{ mode: 'ai' | 'demo'; reply: string; model?: string }> {
  const resp = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subject, messages }),
  })
  if (!resp.ok) throw new Error(await parseError(resp))
  return await resp.json()
}

export async function generateQuiz(params: {
  subject: SubjectName
  difficulty: Difficulty
  count: number
  source?: 'ai' | 'bank'
}): Promise<{ mode: 'ai' | 'demo'; questions: QuizQuestion[]; note?: string }> {
  const resp = await fetch('/api/quiz', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
  if (!resp.ok) {
    let detail = `Request failed (${resp.status})`
    let canUseSampleBank = false
    try {
      const data = await resp.json()
      detail = data?.detail || data?.error || detail
      canUseSampleBank = Boolean(data?.canUseSampleBank)
    } catch {
      /* ignore */
    }
    const err = new Error(detail) as Error & { canUseSampleBank?: boolean }
    err.canUseSampleBank = canUseSampleBank
    throw err
  }
  return await resp.json()
}
