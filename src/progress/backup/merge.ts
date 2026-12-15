import type { Progress } from '../types'
// В старой копии нет данных ЕНТ. Объединяем только архив, оставляя его
// непустые записи на месте, пока пользователь не выбрал другую версию.
export function mergeArchive(current: Progress, incoming: Progress, replace: string[] = []) {
  const conflicts: { id: string; current: string; incoming: string }[] = []
  let added = 0,
    same = 0
  const visits = current.visits.map((old) => {
    const v = incoming.visits.find((item) => item.lessonId === old.lessonId)
    if (!v) return old
    if (!old.note && v.note) {
      added++
      return v
    }
    if (old.note && v.note && old.note !== v.note) {
      conflicts.push({ id: v.lessonId, current: old.note, incoming: v.note })
      return replace.includes(v.lessonId) ? v : old
    }
    if (old.note === v.note) same++
    return old
  })
  for (const v of incoming.visits)
    if (!visits.some((old) => v.lessonId === old.lessonId)) {
      visits.push(v)
      added++
    }
  if (current.visits.length && added)
    visits.sort((a, b) => Date.parse(b.openedAt) - Date.parse(a.openedAt))
  return { data: { visits, settings: incoming.settings }, added, same, conflicts }
}
