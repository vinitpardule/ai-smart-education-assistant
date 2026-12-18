export type SubjectName =
  | 'Mathematics'
  | 'Science'
  | 'English'
  | 'Computer Science'
  | 'General Knowledge'

export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  answer: number
  explanation: string
}

export interface QuizResult {
  id: string
  date: string // ISO timestamp
  subject: SubjectName
  difficulty: Difficulty
  total: number
  correct: number
  score: number // percentage 0-100, rounded
  mode: 'ai' | 'demo'
}

export interface ActivityItem {
  id: string
  ts: string
  type: 'quiz' | 'chat' | 'study'
  text: string
  detail?: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  ts: string
  mode?: 'ai' | 'demo'
  error?: boolean
}

export interface ChatSession {
  id: string
  title: string
  subject: SubjectName
  messages: ChatMessage[]
  createdAt: string
  updatedAt: string
}

export interface AiStatus {
  aiConfigured: boolean
  provider: 'gemini' | 'demo'
  model: string | null
  demoLabel: string | null
}
