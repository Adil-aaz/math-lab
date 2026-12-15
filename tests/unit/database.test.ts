import 'fake-indexeddb/auto'
import { it, expect } from 'vitest'
import { createRepository, RevisionConflict } from '../../src/progress/database/repository'
import { initialProgress } from '../../src/progress/types'

it('помнит место, настройки и заметки после закрытия базы', async () => {
  const db = createRepository('restart')
  expect((await db.read()).data).toEqual(initialProgress)
  await db.openPlan('arrays')
  await Promise.all([db.setSize('large'), db.saveNote('arrays', 'мой вопрос')])
  await db.openPlan('addition')
  await db.openPlan('arrays')
  db.close()
  const reopened = createRepository('restart')
  const { data } = await reopened.read()
  expect(data.settings.textSize).toBe('large')
  expect(data.visits.map((v) => v.lessonId)).toEqual(['arrays', 'addition'])
  expect(data.visits[0]?.note).toBe('мой вопрос')
  reopened.close()
})

it('ошибка записи не уничтожает предыдущие данные', async () => {
  const db = createRepository('rollback')
  await db.openPlan('arrays')
  const snapshot = await db.read()
  await expect(db.openPlan('missing')).rejects.toThrow()
  await expect(db.saveNote('missing', 'нет')).rejects.toThrow()
  expect(await db.read()).toEqual(snapshot)
  db.close()
})

it('подтверждение из старой вкладки не затирает более свежие изменения', async () => {
  const db = createRepository('tabs')
  const other = createRepository('tabs')
  const old = await db.read()
  await other.openPlan('counting')
  await expect(db.restore(old.data, old.revision)).rejects.toBeInstanceOf(RevisionConflict)
  const fresh = await db.read()
  expect(fresh.data.visits).toHaveLength(1)
  await db.restore(old.data, fresh.revision)
  expect((await other.read()).data).toEqual(old.data)
  db.close()
  other.close()
})

it('версия 2 читает данные фазы 1 и оставляет исходную запись без изменений', async () => {
  const { default: Dexie } = await import('dexie')
  const { default: backup } = await import('../fixtures/phase1.json')
  const legacy = new Dexie('upgrade')
  legacy.version(1).stores({ profiles: '' })
  const original = { revision: 17, data: backup.progress }
  await legacy.table('profiles').put(original, 'local')
  const updated = createRepository('upgrade')
  expect((await updated.read()).data).toEqual(backup.progress)
  await updated.openPlan('places')
  await updated.saveNote('places', 'новый лист')
  expect(await legacy.table('profiles').get('local')).toEqual(original)
  updated.close()
  const reopened = createRepository('upgrade')
  const { data } = await reopened.read()
  expect(data.settings).toEqual(backup.progress.settings)
  expect(data.visits.slice(1)).toEqual(backup.progress.visits)
  expect(data.visits[0]?.note).toBe('новый лист')
  reopened.close()
  legacy.close()
})

it('обновление с v2, повторное открытие и откат к обеим прежним записям', async () => {
  const { default: Dexie } = await import('dexie')
  const { default: backup } = await import('../fixtures/phase1.json')
  const old = new Dexie('old23')
  old.version(1).stores({ profiles: '' })
  const v1 = { revision: 4, data: backup.progress }
  const v2 = {
    revision: 8,
    data: {
      ...backup.progress,
      visits: backup.progress.visits.map((v) => ({ ...v, note: 'Қазақша\n' + v.note })),
    },
  }
  await old.table('profiles').bulkPut([v1, v2], ['local', 'precision-v2'])
  const db = createRepository('old23')
  expect((await db.read()).data).toEqual(v2.data)
  expect(await db.original()).toEqual(v1.data)
  await db.saveTopic('powers', '2³')
  await db.saveTopic('radicals', '2³')
  const saved = await db.read()
  expect(saved.ent.notes).toHaveLength(2)
  expect(await old.table('profiles').get('precision-v2')).toEqual(v2)
  expect(await old.table('profiles').get('local')).toEqual(v1)
  db.close()
  const again = createRepository('old23')
  expect(await again.read()).toEqual(saved)
  again.close()
  old.close()
})
it('сбой импорта и повторная отправка не повреждают журнал', async () => {
  const db = createRepository('ent-submit')
  const draft = { task: 'roots', startedAt: new Date().toISOString(), answer: [1], hint: false }
  const { revision } = await db.read()
  await db.submit(draft, false, revision)
  await expect(db.submit(draft, false, revision)).rejects.toBeInstanceOf(RevisionConflict)
  const saved = await db.read()
  expect(saved.ent.attempts).toHaveLength(1)
  await expect(
    db.restore(initialProgress, saved.revision, {
      ...saved.ent,
      attempts: [...saved.ent.attempts, ...saved.ent.attempts],
    }),
  ).rejects.toThrow()
  expect(await db.read()).toEqual(saved)
  expect(await db.previous()).toBeUndefined()
  db.close()
})
it('архив v1/v2 дополняется без потери других записей и без дубликатов', async () => {
  const { mergeArchive } = await import('../../src/progress/backup/merge')
  const { default: backup } = await import('../fixtures/phase1.json')
  const { progressSchema } = await import('../../src/progress/types')
  const incoming = progressSchema.parse(backup.progress)
  const current = {
    ...initialProgress,
    visits: [
      { ...incoming.visits[0]!, note: 'Сейчас' },
      { ...incoming.visits[0]!, lessonId: 'places', note: 'Сохранить' },
    ],
  }
  const preview = mergeArchive(current, incoming)
  expect(preview.conflicts).toHaveLength(1)
  expect(preview.data.visits.map((v) => v.note)).toContain('Сейчас')
  expect(preview.data.visits.map((v) => v.note)).toContain('Сохранить')
  expect(mergeArchive(preview.data, incoming).data).toEqual(preview.data)
  expect(mergeArchive(current, incoming, ['notation']).data.visits.map((v) => v.note)).toContain(
    incoming.visits[0]!.note,
  )
})

it('конфликт текста в двух вкладках защищает тему и архив, включая удаление заметки', async () => {
  const first = createRepository('shared-notes')
  const second = createRepository('shared-notes')
  try {
    await first.openPlan('arrays')
    for (const [save, otherSave, id] of [
      [first.saveTopic, second.saveTopic, 'powers'],
      [first.saveNote, second.saveNote, 'arrays'],
    ] as const) {
      await save(id, 'Начало', '')
      await second.setSize('large')
      await save(id, 'Правило', 'Начало')
      const snapshot = await first.read()
      await expect(otherSave(id, 'Мой черновик', 'Начало')).rejects.toBeInstanceOf(RevisionConflict)
      expect(await second.read()).toEqual(snapshot)
      await otherSave(id, '', 'Правило')
      await expect(save(id, 'Старая копия', 'Правило')).rejects.toBeInstanceOf(RevisionConflict)
    }
  } finally {
    first.close()
    second.close()
  }
})
