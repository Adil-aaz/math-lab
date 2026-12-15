import { expect, it } from 'vitest'
import { allLessons } from '../../src/curriculum/registry'
import { dictionary } from '../../src/curriculum/terminology/dictionary'
import { summarize } from '../../src/progress/statistics'
import { initialProgress } from '../../src/progress/types'

it('в программе десять планов с уникальными адресами, целями и терминами на двух языках', () => {
  expect(allLessons).toHaveLength(10)
  expect(new Set(allLessons.map((x) => x.id)).size).toBe(10)
  expect(allLessons[3]?.id).toBe('arrays')
  for (const plan of allLessons) {
    expect(plan.title.trim()).toBeTruthy()
    expect(plan.objective.trim()).toBeTruthy()
    expect(plan.terms.length).toBeGreaterThan(0)
    for (const key of plan.terms) {
      expect(dictionary[key].ru).toBeTruthy()
      expect(dictionary[key].kk).toBeTruthy()
    }
  }
})

it('статистика различает просмотр плана и личные записи', () => {
  expect(summarize(initialProgress)).toMatchObject({
    opened: 0,
    notes: 0,
    lastSheet: undefined,
    last: undefined,
  })
  const visits = allLessons.map(({ id }, i) => ({
    lessonId: id,
    openedAt: new Date().toISOString(),
    note: i === 0 ? 'текст' : '  ',
  }))
  expect(summarize({ ...initialProgress, visits: visits.slice(0, 2) })).toMatchObject({
    opened: 2,
    notes: 1,
    lastSheet: undefined,
    last: allLessons[0],
  })
  const stats = summarize({
    ...initialProgress,
    visits: [
      { lessonId: 'places', openedAt: new Date().toISOString(), note: 'Мой лист' },
      ...visits,
    ],
  })
  expect(stats).not.toHaveProperty('percent')
  expect(stats.opened).toBe(10)
  expect(stats.notes).toBe(2)
  expect(stats.lastSheet?.id).toBe('places')
  expect(stats.last?.id).toBe('counting')
})

it('справочные листы отделены от старых планов, ссылки на словарь действительны', async () => {
  const { sheets, places } = await import('../../src/curriculum/sheets')
  const ids = [...allLessons, ...sheets].map((item) => item.id)
  expect(new Set(ids).size).toBe(ids.length)
  for (const sheet of sheets) {
    for (const term of sheet.terms) expect(dictionary[term].kk).toBeTruthy()
  }
  expect(places.map((p) => p.digit).join('')).toBe('1245')
  expect(places.map((p) => Number(p.value.replace(/\s/g, '')))).toEqual([1000, 200, 40, 5])
})
