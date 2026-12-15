import { multiplication } from './modules/multiplication'
import { sheets } from './sheets'

export const modules = [multiplication]
export const defaultModule = multiplication
// Сохраняем исходные идентификаторы для старых ссылок и копий версии 1.
export const allLessons = modules.flatMap((item) => item.lessons)
export const allDocuments = [...allLessons, ...sheets]
export const lessonPath = (id: string) => '/learn/' + id
export const sheetPath = (id: string) => '/lab/' + id
export const documentPath = (id: string) =>
  sheets.some((item) => item.id === id) ? sheetPath(id) : lessonPath(id)
export const documentTitle = (id: string) => allDocuments.find((item) => item.id === id)?.title
