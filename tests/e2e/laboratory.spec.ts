import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

const lesson = '/lesson/course/space-metrics/diagonal'
const lab = lesson + '/lab'
const portable = '/Math-Lab.html#'
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const field = (p: Page, name: string) => p.getByRole('textbox', { name, exact: true })
const diagram = (p: Page) => p.getByRole('img', { name: 'Схема прямоугольного параллелепипеда' })
const vertex = (p: Page, text: string) =>
  p.locator('main span').filter({ hasText: new RegExp('^' + text + '$') })
async function ready(p: Page) {
  await expect(p.locator('canvas')).toBeVisible()
  await expect(vertex(p, 'A')).toBeVisible()
}
async function backup(page: Page) {
  await page.goto('/settings')
  const download = page.waitForEvent('download')
  await button(page, 'Скачать копию').click()
  return JSON.parse(readFileSync(await (await download).path(), 'utf8'))
}

test('Вход с обычной схемы, отдельная загрузка 3D, размеры, слои и возврат', async ({ page }) => {
  const scripts: string[] = []
  page.on('request', (r) => {
    if (r.resourceType() === 'script') scripts.push(r.url())
  })
  await page.goto(lesson)
  await page.getByRole('slider').fill('5')
  await page.getByRole('checkbox').uncheck()
  await expect(page.locator('figure output')).toContainText('7,071')
  await expect(page.locator('canvas')).toHaveCount(0)
  expect(scripts.some((s) => s.includes('CuboidScene-'))).toBe(false)
  await page.getByText('Открыть 3D-лабораторию').click()
  await ready(page)
  expect(scripts.filter((s) => s.includes('CuboidScene-'))).toHaveLength(1)
  await expect(field(page, 'Высота h')).toHaveValue('5')
  await expect(page.locator('output')).toContainText('7,071')
  const base = page.getByLabel('Диагональ основания AC')
  const projection = page.getByLabel('Проекция AC и высота CC₁')
  await expect(projection).not.toBeChecked()
  await expect(vertex(page, 'p')).toHaveCount(0)
  await base.check()
  await expect(vertex(page, 'p')).toBeVisible()
  await projection.check()
  await expect(vertex(page, 'p')).toHaveCount(1)
  await page.getByLabel('Диагональ AC₁').uncheck()
  await expect(vertex(page, 'd')).toHaveCount(0)
  await page.getByLabel('Рёбра').uncheck()
  await expect(vertex(page, 'B')).toHaveCount(0)
  await button(page, 'Пример 3 × 4 × 12').click()
  await expect(page.locator('output')).toContainText('d = 13')
  await expect(page.getByText('d = √169 = 13')).toBeVisible()
  await expect(page.getByText('p = √25 = 5')).toBeVisible()
  await field(page, 'Длина a').fill('4,5')
  await field(page, 'Ширина b').fill('6.0')
  await page.getByRole('slider', { name: /Высота/ }).fill('10')
  await expect(page.locator('output')).toContainText('p = 7,5')
  await expect(page.locator('output')).toContainText('d = 12,5')
  await field(page, 'Высота h').fill('21')
  await expect(page.getByRole('alert')).toBeVisible()
  await field(page, 'Высота h').press('Escape')
  await expect(field(page, 'Высота h')).toHaveValue('10')
  await button(page, 'Схема').click()
  await expect(diagram(page)).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('output')).toContainText('d = 12,5')
  await button(page, 'Сбросить').click()
  await expect(page.locator('output')).toContainText('d ≈ 7,81')
  await page.getByText('К занятию').click()
  await expect(page.locator('figure svg[role=img]')).toBeVisible()
})

test('Камера, вращение мышью и клавишами, масштаб, четыре ракурса, изменение размера', async ({
  page,
}) => {
  await page.goto(lab)
  await ready(page)
  const canvas = page.locator('canvas')
  const a = vertex(page, 'A')
  const x = () => a.evaluate((el) => el.getBoundingClientRect().x)
  const start = await x()
  const bounds = (await canvas.boundingBox())!
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
  await page.mouse.down()
  await page.mouse.move(bounds.x + bounds.width / 2 + 45, bounds.y + bounds.height / 2 + 25, {
    steps: 6,
  })
  await page.mouse.up()
  await expect.poll(x).not.toBeCloseTo(start, 0)
  await expect(button(page, 'Общий вид')).toHaveAttribute('aria-pressed', 'false')
  await canvas.press('Home')
  await expect.poll(x).toBeCloseTo(start, 0)
  await button(page, 'Приблизить').click()
  await expect.poll(x).toBeLessThan(start - 5)
  await button(page, 'Отдалить').click()
  await expect.poll(x).toBeCloseTo(start, 0)
  await canvas.press('ArrowRight')
  await expect.poll(x).not.toBeCloseTo(start, 1)
  for (const name of ['Спереди', 'Справа', 'Сверху']) {
    await button(page, name).click()
    await expect(button(page, name)).toHaveAttribute('aria-pressed', 'true')
    await expect(a).toBeVisible()
  }
  await expect(vertex(page, 'p')).toBeVisible()
  await expect(vertex(page, 'd')).toHaveCount(0)
  await expect(vertex(page, 'C₁')).toHaveCount(0)
  const top = await x()
  await field(page, 'Высота h').fill('20')
  await expect(page.locator('output')).toContainText('20,616')
  await expect.poll(x).toBeCloseTo(top, 0)
  await button(page, 'Вернуть общий вид').click()
  await expect(vertex(page, 'C₁')).toBeVisible()
  await expect(button(page, 'Общий вид')).toHaveAttribute('aria-pressed', 'true')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => canvas.evaluate((el) => el.clientWidth)).toBeLessThan(390)
  await expect(a).toBeVisible()
})

test('Отключён WebGL2 и недоступен модуль. Занятие, формулы и тренировка продолжают работать', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      return type.startsWith('webgl') ? null : Reflect.apply(get, this, [type, ...args])
    } as typeof get
  })
  await page.goto(lab)
  await expect(diagram(page)).toBeVisible()
  await expect(page.getByText(/Не удалось запустить 3D/)).toBeVisible()
  await field(page, 'Высота h').fill('12')
  await expect(page.locator('output')).toContainText('d = 13')
  await page.route('**/CuboidScene-*.js', (r) => r.abort())
  await page.reload()
  await expect(diagram(page)).toBeVisible()
  await page.getByText('Самостоятельная задача').click()
  await expect(page).toHaveURL(/diagonal\/control-B$/)
  await expect(page.getByRole('radio')).toHaveCount(4)
})

test('Потеря контекста возвращает схему, повторный запуск сохраняет параметры', async ({
  page,
}) => {
  await page.goto(lab)
  await ready(page)
  await button(page, 'Пример 3 × 4 × 12').click()
  await page.locator('canvas').evaluate((el) => {
    const gl = (el as HTMLCanvasElement).getContext('webgl2')!
    gl.getExtension('WEBGL_lose_context')!.loseContext()
  })
  await expect(diagram(page)).toBeVisible()
  await expect(page.getByText(/Связь с 3D прервалась/)).toBeVisible()
  await expect(field(page, 'Высота h')).toHaveValue('12')
  await button(page, '3D').click()
  await ready(page)
  await expect(page.locator('output')).toContainText('d = 13')
})

test('Переносимая лаборатория не обращается за другими файлами даже при перезапуске сцены', async ({
  page,
}) => {
  const extra: string[] = []
  await page.route('**/*', (route) => {
    const url = route.request().url()
    if (url.endsWith('/Math-Lab.html')) return route.continue()
    extra.push(url)
    return route.abort()
  })
  await page.goto(portable + lab)
  for (let i = 0; i < 3; i++) {
    await ready(page)
    const canvas = await page.locator('canvas').elementHandle()
    await button(page, 'Схема').click()
    await expect(diagram(page)).toBeVisible()
    await expect
      .poll(() =>
        canvas!.evaluate((el) => (el as HTMLCanvasElement).getContext('webgl2')!.isContextLost()),
      )
      .toBe(true)
    await button(page, '3D').click()
  }
  await ready(page)
  expect(extra).toEqual([])
})

test('Самопроверка не меняет профиль. В журнал попадает только ответ на самостоятельную задачу', async ({
  page,
}) => {
  await page.goto(lesson)
  await page.getByLabel('Моя заметка').fill('AC — проекция')
  await expect(page.getByText('Сохранено в браузере')).toBeVisible()
  const before = await backup(page)
  await page.goto(lab)
  await ready(page)
  await button(page, 'Удвоится').click()
  await expect(page.getByText('Попробуйте ещё раз.')).toBeVisible()
  await button(page, 'Не изменится').click()
  await button(page, 'Следующий вопрос').click()
  await button(page, '17').click()
  await button(page, 'Показать на модели').click()
  await expect(page.locator('output')).toContainText('d = 17')
  const after = await backup(page)
  expect(after.ent).toEqual(before.ent)
  expect(after.progress).toEqual(before.progress)
  await page.goto(lab)
  await page.getByText('Самостоятельная задача').click()
  await page.getByRole('radio').first().click()
  await button(page, 'Проверить').click()
  await expect(page.getByText('Разбор', { exact: true })).toBeVisible()
  const saved = await backup(page)
  expect(saved.ent.attempts).toHaveLength(1)
  expect(saved.ent.attempts[0].task).toBe('course-diagonal-control-B')
  expect(saved.ent.notes).toEqual(before.ent.notes)
})

test('Сцена не перерисовывается в покое и возобновляет работу при изменении размеров', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const proto = WebGL2RenderingContext.prototype
    const draw = proto.drawElements
    let calls = 0
    proto.drawElements = function (...args) {
      this.canvas instanceof HTMLCanvasElement && (this.canvas.dataset.draws = String(++calls))
      return draw.apply(this, args)
    }
  })
  await page.goto(lab)
  await ready(page)
  const canvas = page.locator('canvas')
  const draws = async () => Number(await canvas.getAttribute('data-draws'))
  await expect.poll(draws).toBeGreaterThan(0)
  await page.waitForTimeout(400)
  const idle = await draws()
  await page.waitForTimeout(500)
  expect(await draws()).toBe(idle)
  await page.getByRole('slider', { name: /Ширина/ }).press('ArrowRight')
  await expect.poll(draws).toBeGreaterThan(idle)
  await expect(field(page, 'Ширина b')).toHaveValue('4,5')
})

test('Лаборатория с крупным шрифтом от 320 до 1920 пикселей', async ({ page }) => {
  await page.goto('/settings')
  await page.getByText('Очень крупный').click()
  await expect(page.locator('html')).toHaveAttribute('data-size', 'extra')
  await page.goto(lab)
  await ready(page)
  for (const [width, height] of [
    [1366, 768],
    [1920, 1080],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [320, 720],
  ] as const) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => document.fonts.ready)
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await expect
      .poll(() =>
        page
          .locator('canvas')
          .evaluate((el) => Math.abs(el.clientWidth - el.parentElement!.clientWidth)),
      )
      .toBeLessThan(2)
    await expect(vertex(page, 'A')).toBeVisible()
    await expect(page.getByRole('slider', { name: /Длина/ })).toBeVisible()
  }
  await button(page, 'Схема').click()
  await expect(diagram(page)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test.describe('Площади и объёмы', () => {
  const lesson = '/lesson/course/space-metrics/volume'
  const lab = lesson + '/lab'
  const values = (page: Page) => page.locator('output b')
  const cut = (page: Page) => page.getByRole('slider', { name: /Высота верхней части/ })
  const pyramid = (page: Page) => page.getByRole('img', { name: /Сечение правильной/ })

  test('Схемы занятия, общие размеры, переключение фигур и положение сечения', async ({ page }) => {
    await page.goto(lesson)
    await expect(page.locator('figure svg[role="img"]')).toHaveCount(2)
    await expect(page.locator('canvas')).toHaveCount(0)
    await page.getByText('Открыть 3D-лабораторию').click()
    await expect(page.locator('canvas')).toBeVisible()
    await expect(vertex(page, 'h = 8')).toBeVisible()
    await expect(values(page)).toHaveText(['S = 9', 'V = 12', 'V = 84'])
    await button(page, 'Сверху').click()
    await cut(page).fill('25')
    await expect(values(page)).toHaveText(['S = 2,25', 'V = 1,5', 'V = 94,5'])
    await button(page, 'Призма').click()
    await expect(button(page, 'Сверху')).toHaveAttribute('aria-pressed', 'true')
    await expect(values(page)).toHaveText(['S = 36', 'V = 72', 'V = 216'])
    await field(page, 'Сторона a').fill('4,5')
    await field(page, 'Высота h').fill('4.0')
    await expect(values(page)).toHaveText(['S = 20,25', 'V = 20,25', 'V = 60,75'])
    await field(page, 'Сторона a').fill('6')
    await button(page, 'Пирамида').click()
    await expect(page.getByText('ℓ = √(h² + (a/2)²) = 5')).toBeVisible()
    await expect(page.locator('section[aria-label="Параметры фигуры"] strong')).toContainText(
      '= 96',
    )
    await button(page, 'Схема').click()
    await expect(pyramid(page)).toBeVisible()
    await expect(values(page)).toHaveText(['S = 2,25', 'V = 0,75', 'V = 47,25'])
    await button(page, 'Сбросить').click()
    await expect(values(page)).toHaveText(['S = 9', 'V = 12', 'V = 84'])
    await page.getByText('К занятию').click()
    await expect(page.locator('figure')).toBeVisible()
  })

  test('Без модуля 3D схема работает, самопроверка не затрагивает профиль, задача попадает в журнал', async ({
    page,
  }) => {
    await page.goto(lesson)
    await page.getByLabel('Моя заметка').fill('Сравнить объёмы')
    await expect(page.getByText('Сохранено в браузере')).toBeVisible()
    const before = await backup(page)
    await page.route('**/VolumeScene-*.js', (r) => r.abort())
    await page.goto(lab)
    await expect(pyramid(page)).toBeVisible()
    await expect(page.getByText(/Не удалось запустить 3D/)).toBeVisible()
    await cut(page).fill('10')
    await button(page, 'Призма').click()
    await expect(values(page)).toHaveText(['S = 36', 'V = 28,8', 'V = 259,2'])
    await button(page, '144').click()
    await expect(page.getByText('Попробуйте ещё раз.')).toBeVisible()
    await button(page, '96').click()
    await button(page, 'Следующий вопрос').click()
    await button(page, '25').click()
    await button(page, 'Показать на модели').click()
    await expect(values(page)).toHaveText(['S = 25', 'V = 50', 'V = 150'])
    await button(page, 'Следующий вопрос').click()
    await button(page, '63').click()
    await button(page, 'Показать на модели').click()
    await expect(pyramid(page)).toBeVisible()
    await expect(values(page)).toHaveText(['S = 9', 'V = 9', 'V = 63'])
    await page.getByText('К тренировке', { exact: true }).click()
    await expect(page).toHaveURL(/volume\/train-B$/)
    const after = await backup(page)
    expect(after.ent).toEqual(before.ent)
    expect(after.progress).toEqual(before.progress)
    await page.goto(lab)
    await page.getByText('Самостоятельная задача').click()
    await page.getByRole('radio').first().click()
    await button(page, 'Проверить').click()
    await expect(page.getByText('Разбор', { exact: true })).toBeVisible()
    const saved = await backup(page)
    expect(saved.ent.attempts).toHaveLength(1)
    expect(saved.ent.attempts[0].task).toBe('course-volume-control-B')
    expect(saved.ent.notes).toEqual(before.ent.notes)
  })

  test('Переносимый файл, крупный текст и узкий экран', async ({ page }) => {
    await page.goto(portable + '/settings')
    await page.getByText('Очень крупный').click()
    await expect(page.locator('html')).toHaveAttribute('data-size', 'extra')
    await page.goto(portable + lab)
    await expect(vertex(page, 'h = 8')).toBeVisible()
    for (const [width, height] of [
      [1920, 1080],
      [1366, 768],
      [768, 1024],
      [390, 844],
      [320, 720],
    ] as const) {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => document.fonts.ready)
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      await expect(page.locator('canvas')).toBeVisible()
      await expect(cut(page)).toBeVisible()
    }
    await button(page, 'Схема').click()
    await expect(pyramid(page)).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  })
})

test.describe('Векторы в пространстве', () => {
  const lesson = '/lesson/course/space-vectors/dot3'
  const lab = lesson + '/lab'
  const readings = (p: Page) => p.locator('output b')
  test('Вход из темы 18, знак произведения, нулевой вектор и коллинеарность', async ({ page }) => {
    await page.goto(lesson)
    await expect(page.locator('figure svg[role=img]')).toHaveCount(1)
    await expect(page.locator('canvas')).toHaveCount(0)
    await page.getByText('Открыть 3D-лабораторию').click()
    await expect(page.locator('canvas')).toBeVisible()
    await expect(vertex(page, 'u')).toBeVisible()
    await expect(readings(page)).toHaveText(['u · v = 9', 'α = 60°'])
    await button(page, 'z = 0').click()
    await expect(readings(page)).toHaveText(['u · v = 0', 'α = 90°'])
    await button(page, 'z = -3').click()
    await expect(readings(page)).toHaveText(['u · v = -9', 'α = 120°'])
    await field(page, 'v y').fill('0')
    await field(page, 'v z').fill('0')
    await expect(page.locator('output')).toContainText('Угол не определён')
    await expect(page.getByText(/У нулевого вектора/)).toBeVisible()
    await expect(vertex(page, 'v')).toHaveCount(0)
    await field(page, 'v x').fill('−3')
    await field(page, 'v z').fill('3')
    await expect(vertex(page, 'u = v')).toBeVisible()
    await expect(readings(page)).toHaveText(['u · v = 18', 'α = 0°'])
    await page.getByRole('slider', { name: /v x/ }).fill('3')
    await button(page, 'z = -3').click()
    await expect(readings(page)).toHaveText(['u · v = -18', 'α = 180°'])
    await button(page, 'Схема').click()
    await expect(page.getByRole('img', { name: /Схема векторов.*180°/ })).toBeVisible()
    await field(page, 'v x').fill('6')
    await expect(page.getByRole('alert')).toBeVisible()
    await field(page, 'v x').press('Escape')
    await expect(field(page, 'v x')).toHaveValue('3')
    await button(page, 'Сбросить').click()
    await expect(readings(page)).toHaveText(['u · v = 9', 'α = 60°'])
    await page.getByText('К занятию').click()
    await expect(page.locator('figure')).toBeVisible()
  })
  test('Схема при сбое 3D, три вопроса без записи и самостоятельная задача с записью', async ({
    page,
  }) => {
    await page.goto(lesson)
    await page.getByLabel('Моя заметка').fill('Знак скалярного произведения')
    await expect(page.getByText('Сохранено в браузере')).toBeVisible()
    const before = await backup(page)
    await page.route('**/VectorScene-*.js', (r) => r.abort())
    await page.goto(lab)
    await expect(page.getByText(/Не удалось запустить 3D/)).toBeVisible()
    await expect(page.getByRole('img', { name: /Схема векторов/ })).toBeVisible()
    await button(page, '9').click()
    await expect(page.getByText('Попробуйте ещё раз.')).toBeVisible()
    for (const answer of ['3', '0', '120°']) {
      await button(page, answer).click()
      await button(page, 'Показать на модели').click()
      if (answer === '3') await expect(field(page, 'u x')).toHaveValue('-2')
      if (answer === '0') await expect(readings(page)).toHaveText(['u · v = 0', 'α = 90°'])
      if (answer !== '120°') await button(page, 'Следующий вопрос').click()
    }
    await expect(readings(page)).toHaveText(['u · v = -9', 'α = 120°'])
    await page.getByText('К тренировке', { exact: true }).click()
    await expect(page).toHaveURL(/dot3\/train-B$/)
    const after = await backup(page)
    expect(after.ent).toEqual(before.ent)
    expect(after.progress).toEqual(before.progress)
    await page.goto(lab)
    await page.getByText('Самостоятельная задача').click()
    await page.getByRole('radio').first().click()
    await button(page, 'Проверить').click()
    await expect(page.getByText('Разбор', { exact: true })).toBeVisible()
    const saved = await backup(page)
    expect(saved.ent.attempts).toHaveLength(1)
    expect(saved.ent.attempts[0].task).toBe('course-dot3-control-B')
    expect(saved.ent.notes).toEqual(before.ent.notes)
  })
})

test.describe('Симметрия и перенос в пространстве', () => {
  const lesson = '/lesson/course/space-vectors/move3'
  const lab = lesson + '/lab'
  const imageOfA = (p: Page) => p.locator('output b').last()
  test('Плоскости, неподвижная точка, центральная симметрия и последовательность действий', async ({
    page,
  }) => {
    await page.goto(lesson)
    await expect(page.locator('canvas')).toHaveCount(0)
    await page.getByText('Открыть 3D-лабораторию').click()
    await expect(vertex(page, 'A′')).toBeVisible()
    await expect(imageOfA(page)).toHaveText('A′(-2; -1; -3)')
    await button(page, 'Oxz').click()
    await expect(imageOfA(page)).toHaveText('A′(-2; 1; 3)')
    await button(page, 'Oyz').click()
    await expect(imageOfA(page)).toHaveText('A′(2; -1; 3)')
    await button(page, 'Поместить A в Oyz').click()
    await expect(page.getByText(/Точка лежит в плоскости отражения/)).toBeVisible()
    await expect(imageOfA(page)).toHaveText('A′(0; -1; 3)')
    await button(page, 'Сбросить').click()
    await button(page, 'Центр').click()
    await field(page, 'C x').fill('9')
    await expect(imageOfA(page)).toHaveText('A′(20; 1; -3)')
    await button(page, 'Перенос').click()
    await expect(imageOfA(page)).toHaveText('A′(1; 1; 4)')
    await button(page, 'Два шага').click()
    await expect(imageOfA(page)).toHaveText('A′(1; 1; -2)')
    await expect(vertex(page, 'B')).toBeVisible()
    await field(page, 'v z').fill('−9')
    await expect(imageOfA(page)).toHaveText('A′(1; 1; -12)')
    await button(page, 'Схема').click()
    await expect(page.getByRole('img', { name: 'Схема преобразования точки A' })).toBeVisible()
    await button(page, 'Центр').click()
    await expect(field(page, 'C x')).toHaveValue('9')
    await button(page, 'Два шага').click()
    await expect(field(page, 'v z')).toHaveValue('-9')
    await button(page, '3D').click()
    await expect(page.locator('canvas')).toBeVisible()
    await expect(imageOfA(page)).toHaveText('A′(1; 1; -12)')
    await page.getByText('К занятию').click()
    await expect(page.locator('figure')).toBeVisible()
  })
  test('Самопроверка на схеме и сохранение только самостоятельной попытки', async ({ page }) => {
    await page.goto(lesson)
    await page.getByLabel('Моя заметка').fill('Отражение меняет знак одной координаты')
    await expect(page.getByText('Сохранено в браузере')).toBeVisible()
    const before = await backup(page)
    await page.route('**/TransformScene-*.js', (route) => route.abort())
    await page.goto(lab)
    await expect(page.getByText(/Не удалось запустить 3D/)).toBeVisible()
    await button(page, '(2; −3; −4)').click()
    await expect(page.getByText('Попробуйте ещё раз.')).toBeVisible()
    for (const [answer, point] of [
      ['(2; 3; 4)', 'A′(2; 3; 4)'],
      ['5', 'A′(5; -1; -2)'],
      ['7', 'A′(4; 2; 1)'],
    ] as const) {
      await button(page, answer).click()
      await button(page, 'Показать на модели').click()
      await expect(imageOfA(page)).toHaveText(point)
      if (answer !== '7') await button(page, 'Следующий вопрос').click()
    }
    await page.getByText('К тренировке', { exact: true }).click()
    await expect(page).toHaveURL(/move3\/train-B$/)
    const after = await backup(page)
    expect(after.ent).toEqual(before.ent)
    expect(after.progress).toEqual(before.progress)
    await page.goto(lab)
    await page.getByText('Самостоятельная задача').click()
    await page.getByRole('radio').first().click()
    await button(page, 'Проверить').click()
    await expect(page.getByText('Разбор', { exact: true })).toBeVisible()
    const saved = await backup(page)
    expect(saved.ent.attempts).toHaveLength(1)
    expect(saved.ent.attempts[0].task).toBe('course-move3-control-B')
    expect(saved.ent.notes).toEqual(before.ent.notes)
  })
})

test.describe('Сечения тел вращения', () => {
  const lesson = '/lesson/course/solid-figures/section'
  const lab = lesson + '/lab'
  test('Поворот, сравнение тел, перевод диаметра в радиус и точные размеры на схеме', async ({
    page,
  }) => {
    const readings = page.locator('output b')
    await page.goto(lesson)
    await expect(page.locator('canvas')).toHaveCount(0)
    await page.getByText('Открыть 3D-лабораторию').click()
    await expect(page.locator('canvas')).toBeVisible()
    await expect(vertex(page, 'h = 4')).toBeVisible()
    await expect(readings).toHaveText(['ℓ = 5', 'S = 12'])
    await button(page, 'Сверху').click()
    await page.locator('#section-rotation').fill('135')
    await expect(page.getByText('135°')).toBeVisible()
    await page.getByLabel('Показать тело').uncheck()
    await expect(readings).toHaveText(['ℓ = 5', 'S = 12'])
    await button(page, 'Цилиндр').click()
    await expect(readings).toHaveText(['ℓ = 4', 'S = 24'])
    await button(page, 'Диаметр').click()
    const diameter = field(page, 'Диаметр d')
    await expect(diameter).toHaveValue('6')
    await diameter.fill('10')
    await field(page, 'Высота h').fill('12')
    await expect(readings).toHaveText(['ℓ = 12', 'S = 120'])
    await button(page, 'Конус').click()
    await expect(readings).toHaveText(['ℓ = 13', 'S = 60'])
    await diameter.fill('9.5')
    await expect(diameter).toHaveAttribute('aria-invalid', 'true')
    await expect(readings).toHaveText(['ℓ = 13', 'S = 60'])
    await diameter.press('Escape')
    await expect(diameter).toHaveValue('10')
    await button(page, 'Радиус').click()
    await expect(field(page, 'Радиус r')).toHaveValue('5')
    await field(page, 'Радиус r').fill('3,5')
    await button(page, 'Схема').click()
    await expect(page.getByRole('img', { name: 'Осевое сечение конуса' })).toBeVisible()
    await expect(readings).toHaveText(['ℓ = 12,5', 'S = 42'])
    await button(page, '3D').click()
    await expect(page.locator('#section-rotation')).toHaveValue('135')
    await button(page, 'Сбросить').click()
    await expect(page.getByLabel('Показать тело')).toBeChecked()
    await expect(page.locator('#section-rotation')).toHaveValue('45')
    await expect(readings).toHaveText(['ℓ = 5', 'S = 12'])
  })

  test('Без 3D доступны три вопроса, в журнал попадает только самостоятельная задача', async ({
    page,
  }) => {
    await page.goto(lesson)
    await page.getByLabel('Моя заметка').fill('Плоскость проходит через ось')
    await expect(page.getByText('Сохранено в браузере')).toBeVisible()
    const before = await backup(page)
    await page.route('**/AxialScene-*.js', (route) => route.abort())
    await page.goto(lab)
    await expect(page.getByText(/Не удалось запустить 3D/)).toBeVisible()
    await button(page, '16').click()
    await expect(page.getByText('Попробуйте ещё раз.')).toBeVisible()
    for (const [answer, slant, area] of [
      ['24', '3', '24'],
      ['13', '13', '60'],
      ['108', '15', '108'],
    ] as const) {
      await button(page, answer).click()
      await button(page, 'Показать на модели').click()
      await expect(page.locator('output b')).toHaveText(['ℓ = ' + slant, 'S = ' + area])
      if (answer !== '108') await button(page, 'Следующий вопрос').click()
    }
    await page.getByText('К тренировке', { exact: true }).click()
    await expect(page).toHaveURL(/section\/train-B$/)
    const after = await backup(page)
    expect(after.ent).toEqual(before.ent)
    expect(after.progress).toEqual(before.progress)
    await page.goto(lab)
    await page.getByText('Самостоятельная задача').click()
    await page.getByRole('radio').first().click()
    await button(page, 'Проверить').click()
    await expect(page.getByText('Разбор', { exact: true })).toBeVisible()
    const saved = await backup(page)
    expect(saved.ent.attempts).toHaveLength(1)
    expect(saved.ent.attempts[0].task).toBe('course-section-control-B')
    expect(saved.ent.notes).toEqual(before.ent.notes)
  })
})

test.describe('EDU-01 · Осевые сечения', () => {
  const lesson = '/lesson/course/solid-figures/section'
  test('От проверки основ к самостоятельной попытке без подсказок', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const before = await backup(page)
    await page.goto(lesson)
    const guide = page.getByRole('region', { name: 'Урок о сечениях' })
    const options = guide.getByRole('group', { name: 'Варианты ответа' }).getByRole('button')
    await options.first().click()
    await expect(guide.getByText(/Продлите его/)).toBeVisible()
    await guide.getByText('Сверить решение').first().click()
    await expect(guide.getByText(/Диаметр обязательно/)).toBeVisible()
    await expect(button(page, 'Дальше')).toBeDisabled()
    for (const [i, correct] of [1, 0, 2, 1, 0, 2].entries()) {
      await options.nth(correct).click()
      await button(page, i === 5 ? 'К фигурам' : 'Дальше').click()
    }
    await expect(guide.getByText(/вафельный рожок остриём/)).toBeVisible()
    const parts = guide.getByRole('group', { name: 'Части фигуры' })
    for (const [label, value] of [
      ['Радиус', 'r = 3'],
      ['Диаметр', 'd = 6'],
      ['Высота', 'h = 4'],
      ['Образующая', 'ℓ = 5'],
    ] as const) {
      await parts.getByRole('button', { name: label, exact: true }).click()
      await expect(guide.locator('svg text')).toHaveText(value)
    }
    await button(page, 'Цилиндр').click()
    await expect(guide.locator('svg text')).toHaveText('ℓ = 4')
    await button(page, '3. Примеры').click()
    for (const [i, answer] of ['10 см', '17 м', '168 см²', '126 см²'].entries()) {
      await button(page, 'Пример ' + (i + 1)).click()
      await button(page, 'Начать вычисления').click()
      await button(page, 'Продолжить вычисления').click()
      await button(page, 'Продолжить вычисления').click()
      await expect(guide.getByText('Ответ — ' + answer + '.')).toBeVisible()
      await expect(guide.getByText('Проверка.', { exact: true })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    }
    await button(page, 'Выбрать метод').click()
    for (const [i, correct] of [1, 0, 2, 1, 2, 0].entries()) {
      await options.nth((correct + 1) % 3).click()
      await expect(guide.getByText('Проверьте ход мысли.', { exact: true })).toBeVisible()
      await options.nth(correct).click()
      await button(page, i === 5 ? 'К задачам' : 'Дальше').click()
    }
    await page.getByRole('link', { name: 'Задача B', exact: true }).click()
    await expect(page).toHaveURL(/section\/control-B$/)
    await expect(button(page, 'Подсказка')).toHaveCount(0)
    const after = await backup(page)
    expect(after.ent).toEqual(before.ent)
    expect(after.progress).toEqual(before.progress)
  })
  test('Последовательное сравнение фигур без пропуска цилиндра', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 })
    await page.goto(lesson)
    await button(page, '2. На модели').click()
    const diagram = page.locator('figure svg[role=img]')
    for (const title of [
      'Фигуры',
      'Радиус',
      'Диаметр',
      'Высота',
      'Образующая',
      'Сечение',
      'Длины',
      'Площадь',
    ]) {
      if (title !== 'Фигуры') await button(page, 'Далее · ' + title).click()
      await expect(diagram).toHaveAttribute('aria-label', /конуса/)
      if (['Фигуры', 'Образующая', 'Сечение', 'Длины', 'Площадь'].includes(title)) {
        await button(page, 'Сравнить с цилиндром').click()
        await expect(diagram).toHaveAttribute('aria-label', /цилиндра/)
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    }
    await button(page, 'К примерам').click()
    await expect(button(page, 'Начать вычисления')).toBeVisible()
  })
  test('Выделение переносится из урока в 3D и сохраняется на схеме', async ({ page }) => {
    await page.goto(lesson)
    await button(page, '2. На модели').click()
    await button(page, 'Цилиндр').click()
    await button(page, 'Диаметр').click()
    await page.getByText('Открыть 3D-лабораторию').click()
    await expect(vertex(page, 'd = 6')).toBeVisible()
    await expect(page.locator('output b')).toHaveText(['ℓ = 4', 'S = 24'])
    await page.getByLabel('Выделить на модели').selectOption('radius')
    await expect(vertex(page, 'r = 3')).toBeVisible()
    await button(page, 'Схема').click()
    await expect(
      page.getByRole('img', { name: 'Осевое сечение цилиндра' }).locator('text'),
    ).toHaveText('r = 3')
    await button(page, 'Сбросить').click()
    await expect(page.getByLabel('Выделить на модели')).toHaveValue('')
  })
})
