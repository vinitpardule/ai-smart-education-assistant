import type { SubjectName } from './types'

export interface SubjectMeta {
  name: SubjectName
  emoji: string
  tagline: string
  description: string
  topics: string[]
  gradient: string // tailwind gradient classes for the icon tile
  soft: string // soft background tint classes
  text: string // accent text color
  suggestions: string[]
}

export const SUBJECTS: SubjectMeta[] = [
  {
    name: 'Mathematics',
    emoji: '📐',
    tagline: 'Numbers, algebra & geometry',
    description:
      'Master arithmetic, fractions, algebra, geometry and more with clear, step-by-step worked examples and practice questions.',
    topics: ['Fractions', 'Algebra', 'Percentages', 'Geometry', 'Calculus'],
    gradient: 'from-blue-500 to-indigo-600',
    soft: 'bg-blue-50',
    text: 'text-blue-700',
    suggestions: [
      'What is 15% of 200?',
      'Explain fractions step by step',
      'Solve 2x + 3 = 11',
      'Explain Pythagoras’ theorem with an example',
    ],
  },
  {
    name: 'Science',
    emoji: '🔬',
    tagline: 'Biology, physics & chemistry',
    description:
      'Understand photosynthesis, Newton’s laws, the cell, gravity and the water cycle through simple explanations and real examples.',
    topics: ['Photosynthesis', 'Newton’s Laws', 'Cells', 'Gravity', 'Water Cycle'],
    gradient: 'from-emerald-500 to-teal-600',
    soft: 'bg-emerald-50',
    text: 'text-emerald-700',
    suggestions: [
      'Explain photosynthesis',
      'What are Newton’s laws of motion?',
      'What is inside a cell?',
      'Explain the water cycle',
    ],
  },
  {
    name: 'English',
    emoji: '📚',
    tagline: 'Grammar, writing & vocabulary',
    description:
      'Improve grammar, tenses, active and passive voice, essay writing and vocabulary with practical examples and tips.',
    topics: ['Tenses', 'Grammar', 'Essay Writing', 'Vocabulary', 'Voice'],
    gradient: 'from-rose-500 to-pink-600',
    soft: 'bg-rose-50',
    text: 'text-rose-700',
    suggestions: [
      'Explain English tenses simply',
      'What is active and passive voice?',
      'How do I write a strong essay?',
      'Give me tips to improve vocabulary',
    ],
  },
  {
    name: 'Computer Science',
    emoji: '💻',
    tagline: 'Programming & algorithms',
    description:
      'Learn programming basics — variables, loops, functions, arrays and recursion — plus algorithms and complexity in plain language.',
    topics: ['Variables', 'Loops', 'Functions', 'Arrays', 'Recursion'],
    gradient: 'from-violet-500 to-purple-600',
    soft: 'bg-violet-50',
    text: 'text-violet-700',
    suggestions: [
      'How do for loops work?',
      'Explain variables and data types',
      'What is recursion with an example?',
      'What is an algorithm and Big-O?',
    ],
  },
  {
    name: 'General Knowledge',
    emoji: '🌍',
    tagline: 'World, SDGs & citizenship',
    description:
      'Explore current affairs, geography, the United Nations, the Sustainable Development Goals and how education changes lives.',
    topics: ['SDG 4', 'United Nations', 'Geography', 'Democracy', 'World Affairs'],
    gradient: 'from-amber-500 to-orange-600',
    soft: 'bg-amber-50',
    text: 'text-amber-700',
    suggestions: [
      'What is SDG 4 – Quality Education?',
      'What does UNESCO do?',
      'Explain democracy and its features',
      'Tell me about the United Nations',
    ],
  },
]

export const SUBJECT_NAMES: SubjectName[] = SUBJECTS.map((s) => s.name)

export function getSubjectMeta(name: string): SubjectMeta {
  return SUBJECTS.find((s) => s.name === name) ?? SUBJECTS[4]
}
