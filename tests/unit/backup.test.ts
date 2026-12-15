import { describe, expect, it } from 'vitest'
import { parseBackup, readBackup, serializeBackup } from '../../src/progress/backup/backup'
import { noteLimit, type Progress } from '../../src/progress/types'
const visit = { lessonId: 'arrays', openedAt: '2026-03-01T12:34:00.000Z', note: 'Көбейту | 4 × 3' }
const profile: Progress = { settings: { textSize: 'extra' }, visits: [visit] }
const valid = parseBackup(serializeBackup(profile))

describe('Резервная копия', () => {
  it('сохраняет размер текста, порядок планов, время и заметки', () => {
    const progress = {
      ...profile,
      visits: [visit, { ...visit, lessonId: 'counting', note: 'строка\n2' }],
    }
    expect(parseBackup(serializeBackup(progress))).toEqual({
      app: 'math-lab',
      version: 2,
      exportedAt: expect.any(String),
      progress,
    })
  })
  it.each([
    ['{', 'формате JSON'],
    ['null', 'не резервная копия'],
    [JSON.stringify({ ...valid, version: 3 }), 'версия'],
    [JSON.stringify({ ...valid, other: true }), 'повреждённые'],
    [JSON.stringify({ ...valid, exportedAt: 'yesterday' }), 'повреждённые'],
  ])('понятная ошибка для %s', (input, error) => expect(() => parseBackup(input)).toThrow(error))
  it.each([
    { ...profile, settings: { textSize: 'huge' } },
    { ...profile, visits: [visit, visit] },
    { ...profile, visits: [{ ...visit, lessonId: 'unknown' }] },
    { ...profile, visits: [{ ...visit, note: 'a'.repeat(noteLimit + 1) }] },
    { ...profile, visits: [{ ...visit, openedAt: '2025-02-29T10:00:00Z' }] },
    { ...profile, visits: [{ ...visit, completed: true }] },
  ])('отклоняет изменения схемы и ошибочные значения', (progress) => {
    expect(() => parseBackup(JSON.stringify({ ...valid, progress }))).toThrow('повреждённые')
  })
  it('отклоняет файл больше 32 МБ до чтения', async () => {
    await expect(readBackup({ size: 32 * 1024 * 1024 + 1 } as File)).rejects.toThrow(
      'Слишком большой',
    )
  })
})

it('файл, выгруженный первой версией, можно открыть и снова сохранить', async () => {
  const { default: legacy } = await import('../fixtures/phase1.json')
  const v1 = parseBackup(JSON.stringify(legacy))
  expect(v1.progress).toEqual(legacy.progress)
  expect(parseBackup(serializeBackup(v1.progress))).toMatchObject({
    version: 2,
    progress: v1.progress,
  })
  expect(() =>
    parseBackup(
      JSON.stringify({
        ...legacy,
        progress: { ...profile, visits: [{ ...visit, lessonId: 'places' }] },
      }),
    ),
  ).toThrow('повреждённые')
})
