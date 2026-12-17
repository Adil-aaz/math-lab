import { lessonPath, lessons, skillPath } from '../course/bank'
import { SectionSvg } from '../laboratory/experiments/axial/SectionSvg'
import { initial, measure } from '../laboratory/experiments/axial/mathematics'
import { useProgress } from '../progress/useProgress'
import { buildRoute } from '../diagnostics/route'
import { routePath } from '../diagnostics/bank'
import { TopicNotes } from '../workspace/Notes'
import { tasks } from '../practice/tasks'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChartNoAxesColumn,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  FileText,
  Grid2x2,
  ListTree,
  Map as MapIcon,
  NotebookPen,
  Search,
  Sigma,
  X,
} from 'lucide-react'
import {
  catalog,
  currentEdition,
  editions,
  mapPath,
  numberLabel,
  searchProgram,
  sectionPath,
  topicPath,
} from '../curriculum/ent'
import type { Edition, Section, Topic } from '../curriculum/ent/types'
import { dictionary } from '../curriculum/terminology/dictionary'
import { Diagram } from './Diagram'
import s from './program.module.css'

function Basis({ edition }: { edition: Edition }) {
  return (
    <section className={s.basis}>
      <h2>
        <FileText size={18} />
        Версия программы
      </h2>
      <p>
        {edition.status === 'working'
          ? 'Рабочая основа по спецификации НЦТ с '
          : 'Спецификация НЦТ с '}
        {edition.id} года.
      </p>
      {edition.status === 'working' && (
        <p>Программа ЕНТ на 2027 год требует отдельного подтверждения.</p>
      )}
    </section>
  )
}

function ExamDetails({ edition }: { edition: Edition }) {
  const { ent } = useProgress()
  const lastRun = ent.exams?.at(-1)
  const step = buildRoute(ent).find((r) => !r.later)
  const count = edition.formats.reduce((n, item) => n + item.count, 0)
  return (
    <aside className={s.details}>
      {step && (
        <section>
          <h2>Мой маршрут</h2>
          <p>
            Тема {numberLabel(step.set.topic.number)} · {step.title}
          </p>
          <Link className="text-link" to={routePath}>
            Открыть маршрут <ArrowRight size={16} />
          </Link>
        </section>
      )}
      <section>
        <h2>
          <FileText size={18} />
          Профильный тест
        </h2>
        <div className={s.total}>
          <strong>{count}</strong> заданий
        </div>
        <dl>
          {edition.formats.map((format) => (
            <div key={format.label}>
              <dt>{format.label}</dt>
              <dd className="number">{format.count}</dd>
            </div>
          ))}
        </dl>
        <Link
          className="text-link"
          to={lastRun && !lastRun.ended ? '/exam/' + lastRun.id : '/exam'}
        >
          {lastRun && !lastRun.ended ? 'Продолжить тест' : 'К пробному тесту'}{' '}
          <ArrowRight size={16} />
        </Link>
      </section>
      <section>
        <h2>
          <ChartNoAxesColumn size={18} />
          Уровни сложности
        </h2>
        <div className={s.scale} aria-hidden="true">
          {edition.levels.map((level) => (
            <span key={level.id} style={{ flex: level.count }} />
          ))}
        </div>
        <dl className={s.levels}>
          {edition.levels.map((level) => (
            <div key={level.id}>
              <dt>
                <strong>{level.id}</strong>
                {level.label}
              </dt>
              <dd className="number">{(level.count / count) * 100}%</dd>
            </div>
          ))}
        </dl>
      </section>
      <Basis edition={edition} />
    </aside>
  )
}

function Rail({ edition, section }: { edition: Edition; section?: Section }) {
  const navigate = useNavigate()
  return (
    <aside className={s.rail}>
      <div className={s.heading}>
        <h2>Разделы программы</h2>
        <p>
          {edition.sections.length} разделов · {catalog(edition).length} тем
        </p>
      </div>
      <nav className={s.railNav} aria-label="Разделы программы">
        {edition.sections.map((item) => (
          <Link
            key={item.id}
            to={sectionPath(edition, item)}
            aria-current={section === item ? 'location' : undefined}
          >
            <span className="number">{numberLabel(item.number)}</span>
            {item.name}
          </Link>
        ))}
      </nav>
      <label className={s.mobileSelect}>
        <select
          aria-label="Выбрать раздел"
          value={section ? sectionPath(edition, section) : mapPath(edition)}
          onChange={(e) => navigate(e.target.value)}
        >
          <option value={mapPath(edition)}>Все разделы программы</option>
          {edition.sections.map((item) => (
            <option key={item.id} value={sectionPath(edition, item)}>
              {numberLabel(item.number)} · {item.name}
            </option>
          ))}
        </select>
      </label>
      <Link className={s.history} to="/progress">
        <NotebookPen size={17} />
        История и заметки
        <ChevronRight size={16} />
      </Link>
    </aside>
  )
}

function TopicRows({
  edition,
  section,
  query = '',
}: {
  edition: Edition
  section: Section
  query?: string
}) {
  return (
    <ol className={s.rows}>
      {section.topics.map((topic) => (
        <li key={topic.id}>
          <Link to={topicPath(edition, topic) + query}>
            <span className="number">{numberLabel(topic.number)}</span>
            <span>{topic.title}</span>
            <ChevronRight size={17} />
          </Link>
        </li>
      ))}
    </ol>
  )
}
const normalize = (text: string) => text.toLowerCase().replaceAll('ё', 'е').trim()

const lessonLinks = lessons.flatMap(({ topic, skills }) => {
  const links = skills.map((skill) => ({
    topic,
    name: skill.name,
    terms: normalize(skill.theory),
    path: skillPath(topic.id, skill),
  }))
  if (topic.id === 'algebraic') {
    links.unshift({
      topic,
      name: 'Квадратные уравнения',
      terms: 'дискриминант парабола виет',
      path: '/lesson/quadratics',
    })
  }
  return links
})

function Start({ edition }: { edition: Edition }) {
  const first = lessonLinks.find((item) => item.path === '/lesson/course/solid-figures/section')!
  return (
    <>
      <div className={s.center}>
        <header className={s.head}>
          <div>
            <h1>Подготовка к ЕНТ</h1>
            <p>
              {edition.subject} · {edition.id}
            </p>
          </div>
        </header>
        <article className={'panel ' + s.start}>
          <div className={s.intro}>
            <div>
              <div className="eyebrow">Первый урок · Тема {numberLabel(first.topic.number)}</div>
              <h2>{first.name}</h2>
              <p>
                Начните с основ, сравните конус и цилиндр на модели и разберите четыре задачи по
                шагам.
              </p>
            </div>
            <SectionSvg m={measure(initial)} focus="cut" />
          </div>
          <div className={s.actions}>
            <Link className="primary" to={first.path}>
              Начать урок <ArrowRight size={17} />
            </Link>
            <Link className="secondary" to={mapPath(edition)}>
              <MapIcon size={17} />
              Выбрать тему
            </Link>
          </div>
        </article>
        <nav className={'panel ' + s.shortcuts} aria-label="Другие способы начать">
          <Link to="/lesson/quadratics">
            <BookOpen size={20} />
            <span>
              <strong>Квадратные уравнения · 05</strong>
              <small>Начните с трёх входных вопросов</small>
            </span>
            <ChevronRight size={18} />
          </Link>
          <Link to="/diagnostics">
            <ClipboardList size={20} />
            <span>
              <strong>Подобрать темы для подготовки</strong>
              <small>Пройдите предварительную диагностику из 18 заданий</small>
            </span>
            <ChevronRight size={18} />
          </Link>
        </nav>
      </div>
      <ExamDetails edition={edition} />
    </>
  )
}

function LessonLinks({
  items,
  query,
  search = false,
}: {
  items: typeof lessonLinks
  query: string
  search?: boolean
}) {
  if (!items.length) return null
  return (
    <nav className={s.lessons} aria-label={search ? 'Найденные уроки' : 'Уроки темы'}>
      <h2>{search ? 'Найденные уроки' : 'Выберите урок'}</h2>
      {items.map((item) => (
        <Link key={item.path} to={item.path} state={{ lessonQuery: query, lessonSearch: search }}>
          <BookOpen size={17} />
          <span>
            {item.name}
            {search && (
              <small>
                Тема {numberLabel(item.topic.number)} · {item.topic.title}
              </small>
            )}
          </span>
          <ChevronRight size={17} />
        </Link>
      ))}
    </nav>
  )
}

function Overview({ edition, section }: { edition: Edition; section: Section }) {
  const i = edition.sections.indexOf(section)
  const sections = edition.sections
  return (
    <>
      <div className={s.center}>
        <header className={s.head}>
          <div>
            <h1>Подготовка к ЕНТ</h1>
            <p>
              {edition.subject} · {edition.id}
            </p>
          </div>
          <div className="row">
            <Link to={mapPath(edition)} className="primary">
              <MapIcon size={17} />
              Карта программы
            </Link>
          </div>
        </header>
        <article className={s.plate}>
          <div className={s.bar}>
            <h2>
              <Grid2x2 size={17} />
              Раздел {numberLabel(section.number)} из {sections.length}
            </h2>
            <div className={s.tools}>
              <Link
                className="tool"
                aria-label="Предыдущий раздел"
                title="Предыдущий раздел"
                to={sectionPath(edition, sections[(i + sections.length - 1) % sections.length]!)}
              >
                <ChevronLeft size={17} />
              </Link>
              <Link
                className="tool"
                aria-label="Следующий раздел"
                title="Следующий раздел"
                to={sectionPath(edition, sections[(i + 1) % sections.length]!)}
              >
                <ChevronRight size={17} />
              </Link>
            </div>
          </div>
          <div className={s.paper}>
            <div>
              <h2
                data-long={section.name.length > 10 || undefined}
                data-medium={section.name.length >= 9 || undefined}
              >
                {section.name}
              </h2>
              <p lang="kk">{section.kk}</p>
            </div>
            <Diagram section={section} />
          </div>
          <h3 className={'eyebrow ' + s.groupLabel}>Темы раздела</h3>
          <TopicRows edition={edition} section={section} />
        </article>
      </div>
      <ExamDetails edition={edition} />
    </>
  )
}

function TopicView({
  edition,
  topic,
  section,
}: {
  edition: Edition
  topic: Topic
  section: Section
}) {
  const all = catalog(edition)
  const index = all.findIndex((item) => item.topic === topic)
  const prev = all[index - 1],
    next = all[index + 1]
  const [params] = useSearchParams()
  const example = tasks.find((q) => q.topic === topic.id)
  const sameTitle = topic.title + '.' === topic.scope
  const q = params.get('q')
  const back = q ? mapPath(edition) + '?' + new URLSearchParams({ q }) : mapPath(edition)
  return (
    <>
      <div className={s.center}>
        <div className={s.head}>
          <Link className="text-link" to={back}>
            <ArrowLeft size={16} />
            {q ? 'К результатам поиска' : 'Карта программы'}
          </Link>
          <Link className="text-link" to={sectionPath(edition, section)}>
            Раздел {numberLabel(section.number)}
            <ArrowRight size={16} />
          </Link>
        </div>
        <article className={s.plate}>
          <div className={s.bar}>
            <Link to={sectionPath(edition, section)}>
              <Grid2x2 size={16} />
              {section.name}
            </Link>
            <span className="number">
              ТЕМА {numberLabel(topic.number)} / {all.length}
            </span>
          </div>
          <div className={s.description}>
            {sameTitle && <div className="eyebrow">Тема программы</div>}
            <h1>{topic.title}</h1>
          </div>
          {edition.id === '2026' && (
            <div className={s.lesson}>
              <LessonLinks
                items={lessonLinks.filter((item) => item.topic.id === topic.id)}
                query={q ?? ''}
              />
              <div className="row">
                <Link className={s.plan} to={lessonPath(topic.id)} state={{ lessonQuery: q }}>
                  <ListTree size={16} />
                  <span>Занятия по теме</span>
                  <small>План и результаты</small>
                </Link>
                <Link className="text-link" to={'/diagnostics/topic/' + topic.id}>
                  Проверить навыки темы <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          )}
          {!sameTitle && (
            <div className={s.scope}>
              <h2 className="eyebrow">В программе</h2>
              <p>{topic.scope}</p>
            </div>
          )}
          <figure className={s.formula}>
            <div className="eyebrow">Пример записи</div>
            <div className={s.expression}>
              {topic.formula.includes('\n') ? (
                <span className={s.system}>{topic.formula}</span>
              ) : (
                topic.formula
              )}
            </div>
            <figcaption>{topic.caption}</figcaption>
          </figure>
        </article>
        <nav className={s.bottom} aria-label="Переход между темами">
          {prev ? (
            <Link to={topicPath(edition, prev.topic)} className="secondary">
              <ArrowLeft size={16} />
              Тема {numberLabel(prev.topic.number)}
            </Link>
          ) : (
            <Link className="text-link" to={sectionPath(edition, section)}>
              <ArrowLeft size={16} />К разделу
            </Link>
          )}
          {next ? (
            <Link className="primary" to={topicPath(edition, next.topic)}>
              Тема {numberLabel(next.topic.number)}
              <ArrowRight size={16} />
            </Link>
          ) : (
            <Link className="primary" to={mapPath(edition)}>
              Все темы
              <ListTree size={16} />
            </Link>
          )}
        </nav>
      </div>
      <aside className={s.details}>
        <section>
          <h2>
            <BookOpen size={18} />
            Термины
          </h2>
          <dl className={s.terms}>
            {topic.terms.map((t) => (
              <div key={t}>
                <dt>
                  <Link to={'/reference?' + new URLSearchParams({ q: dictionary[t].ru })}>
                    {dictionary[t].ru}
                  </Link>
                </dt>
                <dd lang="kk">{dictionary[t].kk}</dd>
              </div>
            ))}
          </dl>
          <Link to="/reference" className="text-link">
            Справочник
            <ArrowRight size={16} />
          </Link>
        </section>
        {example && (
          <section>
            <Link className="text-link" to={'/practice/' + example.id}>
              Проверочный пример <ArrowRight size={16} />
            </Link>
          </section>
        )}
        <TopicNotes topic={topic.id} />
        <Basis edition={edition} />
      </aside>
    </>
  )
}

function ProgramMap({ edition }: { edition: Edition }) {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const matches = searchProgram(edition, query)
  const words = normalize(query).split(/\s+/)
  const found =
    edition.id === '2026' && /[а-яёa-z]{2}/i.test(query)
      ? lessonLinks.filter((item) => {
          const title = normalize(item.name)
          return words.every(
            (word) => title.includes(word) || (word.length >= 3 && item.terms.includes(word)),
          )
        })
      : []
  const total = matches.reduce((n, item) => n + item.topics.length, 0)
  const counts = []
  if (found.length) counts.push('Найдено уроков — ' + found.length)
  if (total) counts.push('Найдено тем — ' + total)
  function change(search: string) {
    setParams(search ? { q: search } : {}, { replace: true })
  }
  return (
    <>
      <div className={s.center}>
        <header className={s.head}>
          <div>
            <h1>Карта программы</h1>
            <p>
              {edition.subject} · {edition.id}
            </p>
          </div>
          <Link className="text-link" to="/">
            <ArrowLeft size={16} />К обзору
          </Link>
        </header>
        <div className={s.search}>
          <Search size={18} />
          <input
            aria-label="Поиск по программе"
            placeholder="Урок, термин или номер темы"
            type="search"
            value={query}
            onChange={(e) => change(e.target.value)}
          />
          {query && (
            <button aria-label="Очистить поиск" onClick={() => change('')}>
              <X size={17} />
            </button>
          )}
        </div>
        <div className={s.results} role="status">
          {counts.length
            ? counts.join(' · ')
            : 'Темы не найдены. Измените запрос или укажите номер от 1 до ' +
              catalog(edition).length +
              '.'}
        </div>
        {found.length > 0 && (
          <div className={'panel ' + s.found}>
            <LessonLinks items={found} query={query} search />
          </div>
        )}
        {matches.length > 0 && (
          <div className={'panel ' + s.map}>
            {matches.map((item) => (
              <section key={item.id}>
                <h2>
                  <Link to={sectionPath(edition, item)}>
                    <span className="number">{numberLabel(item.number)}</span>
                    {item.name}
                    <ArrowRight size={16} />
                  </Link>
                </h2>
                <TopicRows edition={edition} section={item} query={query ? '?' + params : ''} />
              </section>
            ))}
          </div>
        )}
      </div>
      <aside className={s.details}>
        <Basis edition={edition} />
        <section>
          <h2>
            <Sigma size={18} />
            Поиск по темам
          </h2>
          <p>
            Введите название урока, номер темы от 1 до {catalog(edition).length} или термин на
            русском или казахском языке.
          </p>
          <p>
            Выберите тему, чтобы увидеть её уроки. Найденный по названию урок можно открыть сразу.
          </p>
        </section>
      </aside>
    </>
  )
}

export function Program() {
  const { revision, sectionId, topicId } = useParams()
  const edition = revision ? editions.find((v) => v.id === revision) : currentEdition
  const entry =
    edition && topicId ? catalog(edition).find((t) => t.topic.id === topicId) : undefined
  const section =
    entry?.section ??
    (sectionId ? edition?.sections.find((item) => item.id === sectionId) : undefined)
  if (!edition || (topicId && !entry) || (sectionId && !section)) {
    return (
      <div className="fallback">
        <h1>Материал не найден</h1>
        <Link to={mapPath(currentEdition)} className="primary">
          Карта программы
        </Link>
      </div>
    )
  }
  return (
    <div className={s.shell}>
      <Rail edition={edition} section={section} />
      {!revision ? (
        <Start edition={edition} />
      ) : entry ? (
        <TopicView edition={edition} {...entry} />
      ) : section ? (
        <Overview edition={edition} section={section} />
      ) : (
        <ProgramMap edition={edition} />
      )}
    </div>
  )
}
