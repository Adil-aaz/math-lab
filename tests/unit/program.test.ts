import { expect, it } from 'vitest'
import {
  catalog,
  currentEdition,
  editions,
  searchProgram,
  sectionPath,
  topicPath,
} from '../../src/curriculum/ent'
import { allDocuments } from '../../src/curriculum/registry'
import { dictionary } from '../../src/curriculum/terminology/dictionary'

const edition = currentEdition
const topics = catalog(edition).map((item) => item.topic)
it('рабочая редакция 2026 года содержит 10 разделов и 18 тем в согласованном порядке', () => {
  expect(edition).toMatchObject({ id: '2026', status: 'working' })
  expect(editions.map((item) => item.id)).toEqual(['2026'])
  expect(edition.sections.map((s) => s.topics.length)).toEqual([4, 3, 2, 1, 1, 1, 1, 2, 2, 1])
  expect(edition.sections.map((s) => s.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  expect(topics.map((t) => t.number)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1))
  expect(edition.formats.map((item) => item.count)).toEqual([25, 5, 5, 5])
  expect(edition.levels.map((item) => item.count)).toEqual([20, 12, 8])
})

it('адреса привязаны к редакции и устойчивым ключам, архив независим', () => {
  const paths = [
    ...topics.map((t) => topicPath(edition, t)),
    ...edition.sections.map((s) => sectionPath(edition, s)),
  ]
  expect(new Set(paths).size).toBe(28)
  for (const path of paths) expect(path).toMatch(/^\/program\/2026\/(topic|section)\/[a-z-]+$/)
  expect(allDocuments).toHaveLength(13)
  const ids = allDocuments.map((d) => d.id)
  for (const t of topics) expect(ids).not.toContain(t.id)
  expect(topicPath(edition, { ...topics[0]!, number: 99 })).toBe(topicPath(edition, topics[0]!))
})

it('для каждой темы доступны формулировка, пример и поиск по связанным терминам', () => {
  for (const topic of topics) {
    for (const text of [topic.title, topic.scope, topic.formula, topic.caption])
      expect(text.trim()).toBeTruthy()
    expect(topic.terms.length).toBeGreaterThan(0)
    for (const term of topic.terms) {
      for (const value of [dictionary[term].ru, dictionary[term].kk]) {
        expect(value.trim()).toBeTruthy()
        expect(searchProgram(edition, value).flatMap((s) => s.topics)).toContain(topic)
      }
    }
  }
})
it('номер ищет конкретную тему, термины учитывают регистр и ё', () => {
  const results = (q: string) =>
    searchProgram(edition, q).flatMap((s) => s.topics.map((t) => t.number))
  expect(results(' 05 ')).toEqual([5])
  expect(results('19')).toEqual([])
  expect(results('СОКРАЩЕННОГО умножения')).toEqual([4])
  expect(results('ТЕҢСІЗДІК')).toEqual([10, 11])
  expect(results('')).toHaveLength(18)
})
