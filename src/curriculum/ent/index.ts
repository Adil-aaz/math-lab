import { edition2026 } from './2026'
import { dictionary } from '../terminology/dictionary'
import type { Edition, Section, Topic } from './types'

export const editions: readonly Edition[] = [edition2026]
export const currentEdition: Edition = edition2026
export const numberLabel = (n: number) => String(n).padStart(2, '0')
export const mapPath = (edition: Edition) => '/program/' + edition.id
export const sectionPath = (edition: Edition, section: Section) =>
  mapPath(edition) + '/section/' + section.id
export const topicPath = (edition: Edition, topic: Topic) => mapPath(edition) + '/topic/' + topic.id
export const catalog = (edition: Edition) =>
  edition.sections.flatMap((section) => section.topics.map((topic) => ({ section, topic })))

const normalize = (term: string) => term.toLowerCase().replaceAll('ё', 'е').trim()
export function searchProgram(edition: Edition, text: string) {
  const query = normalize(text)
  return edition.sections
    .map((section) => ({
      ...section,
      topics: section.topics.filter((topic) => {
        if (/^\d+$/.test(query)) return topic.number === Number(query)
        const words = [
          section.name,
          section.kk,
          topic.title,
          topic.scope,
          ...topic.terms.flatMap((key) => [dictionary[key].ru, dictionary[key].kk]),
        ]
        const index = normalize(words.join(' '))
        return query.split(/\s+/).every((part) => index.includes(part))
      }),
    }))
    .filter((section) => section.topics.length)
}
