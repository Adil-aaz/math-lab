import type { Term } from '../terminology/dictionary'

// Стабильные ключи не зависят от номера темы в конкретной редакции.
export interface Topic {
  id: string
  number: number
  title: string
  scope: string
  terms: readonly Term[]
  formula: string
  caption: string
}
export interface Section {
  id: string
  number: number
  name: string
  kk: string
  figure: string
  topics: readonly Topic[]
}
export interface Edition {
  id: string
  status: 'working' | 'verified'
  subject: string
  source: string
  formats: readonly { label: string; count: number }[]
  levels: readonly { id: string; label: string; count: number }[]
  sections: readonly Section[]
}
