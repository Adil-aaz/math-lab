import type { Term } from './terminology/dictionary'

export interface LessonPlan {
  id: string
  title: string
  objective: string
  terms: Term[]
}

export interface LearningModule {
  id: string
  subject: string
  title: { ru: string; kk: string }
  lessons: LessonPlan[]
  verification: 'UNVERIFIED' | 'SOURCE_CHECKED' | 'INDEPENDENTLY_REVIEWED'
}
