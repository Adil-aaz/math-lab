import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const guide = (p: Page) => p.getByRole('region', { name: 'Исследование и расчёты' })
const field = (p: Page, name: string) => p.getByRole('textbox', { name, exact: true })
const ranged = (p: Page, name: string) => p.getByRole('slider', { name, exact: true })
const picker = (p: Page, name: string) => p.getByRole('combobox', { name, exact: true })
async function profile(page: Page) {
  await page.goto('/settings')
  const file = page.waitForEvent('download')
  await button(page, 'Скачать копию').click()
  const { ent, progress } = JSON.parse(readFileSync(await (await file).path(), 'utf8'))
  return { ent, progress }
}

const routes = [
  {
    id: 'volume',
    guess: 'Удвоится',
    answers: ['175', '190'],
    check: 'дно, крышку',
    run: async (p: Page) => {
      await field(p, 'Сторона a').fill('6')
      await expect(guide(p)).toContainText('144 см³')
    },
  },
  {
    id: 'section',
    guess: 'Останется четверть площади',
    answers: ['6', '36'],
    check: 'квадрат радиуса',
    run: async (p: Page) => {
      await ranged(p, 'Высота от основания').fill('50')
      await expect(p.getByLabel('Размеры поперечного сечения')).toContainText('28,274')
    },
  },
  {
    id: 'dot3',
    guess: 'Нулевой вектор',
    answers: ['−4', '3', '0', '5'],
    check: 'квадраты координат',
    run: async (p: Page) => {
      for (const [axis, value] of [
        ['x', '-3'],
        ['y', '-1'],
        ['z', '0'],
      ] as const)
        await field(p, 'v ' + axis).fill(value)
      await expect(p.getByLabel('Результат операции')).toContainText('Нет направления')
    },
  },
  {
    id: 'move3',
    guess: 'Останется прежней',
    answers: ['2', '2', '4', '3'],
    check: 'сохраняет расстояние',
    run: async (p: Page) => {
      await ranged(p, 'Угол поворота').fill('90')
      await expect(guide(p)).toContainText('B′(-1; 4; 1)')
      await expect(p.getByLabel('Сравнение фигур')).toContainText('7,5 → 7,5')
    },
  },
]
for (const route of routes)
  test(
    route.id + ' · восемь шагов, действие на модели, ошибка, повтор и сверка',
    async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.goto('/world/' + route.id)
      // Проверяем на непустом журнале после настоящей контрольной попытки.
      let saved
      if (route.id === 'volume') {
        await page.getByRole('link', { name: 'Самостоятельная задача' }).click()
        await page.getByRole('radio').first().click()
        await button(page, 'Проверить').click()
        await expect(page.getByText('Разбор', { exact: true })).toBeVisible()
        saved = await profile(page)
        expect(saved.ent.attempts).toHaveLength(1)
        expect(saved.ent.attempts[0].task).toBe('course-volume-control-B')
        await page.goto('/world/volume')
      }
      const panel = guide(page)
      const action = (name: string) => panel.getByRole('button', { name, exact: true })
      await expect(page.locator('canvas')).toBeVisible()
      await action('Выдвинуть гипотезу').click()
      await expect(action('Проверить опытом')).toBeDisabled()
      await action(route.guess).click()
      await action('Проверить опытом').click()
      await expect(action('Почему так?')).toBeDisabled()
      await route.run(page)
      await expect(panel.getByRole('status')).toContainText(
        route.id === 'volume' ? 'отличается от прогноза' : 'Гипотеза подтвердилась',
      )
      for (const name of ['Почему так?', 'К формулам', 'Разобрать пример'])
        await action(name).click()
      expect(await panel.getByRole('listitem').count()).toBeGreaterThanOrEqual(3)
      await action('Решить задачу').click()
      const inputs = panel.getByRole('textbox')
      await expect(inputs).toHaveCount(route.answers.length)
      for (const input of await inputs.all()) await input.fill('99')
      await inputs.first().fill('не число')
      await expect(action('Проверить ответ')).toBeDisabled()
      await inputs.first().fill('99')
      await action('Проверить ответ').click()
      await expect(panel).toContainText('Разберём ошибки')
      await expect(panel).toContainText(route.check)
      await action('Исправить ответ').click()
      for (const [i, n] of route.answers.entries()) await inputs.nth(i).fill(n)
      await action('Проверить ответ').click()
      await expect(panel.getByRole('status')).toHaveText('Верно!')
      await action('Проверить на модели').click()
      await expect(page.locator('canvas')).toBeVisible()
      await button(page, 'Схема').click()
      await expect(page.getByRole('img').first()).toBeVisible()
      await expect(panel).toContainText('Шаг 8 из 8')
      await action('Сначала').click()
      await expect(panel).toContainText('Шаг 1 из 8')
      if (saved) expect(await profile(page)).toEqual(saved)
      expect(errors).toEqual([])
    },
  )

test('Выбор грани мышью, высота, оба основания и численная подстановка', async ({ page }) => {
  await page.goto('/world/volume')
  const part = picker(page, 'Выделить на модели')
  await expect(page.getByText('h = 8', { exact: true })).toBeVisible()
  const canvas = page.locator('canvas')
  const { width, height } = (await canvas.boundingBox())!
  await canvas.click({ position: { x: width / 2 + 15, y: height / 2 + 12 } })
  await expect(part).toHaveValue(/^side[1-4]$/)
  await expect(page.getByLabel('Параметры фигуры')).toContainText('Треугольник')
  await part.selectOption('height')
  await expect(page.getByText(/Перпендикуляр к основанию/)).toBeVisible()
  await button(page, 'Призма').click()
  await part.selectOption('top')
  await expect(page.getByText('Квадрат · 36 см²')).toBeVisible()
  await button(page, 'Пирамида').click()
  await expect(part).toHaveValue('base')
  await field(page, 'Высота h').fill('4')
  await button(page, 'Расчёты').click()
  await expect(guide(page)).toContainText('36 × 4 ÷ 3 = 48 см³')
  await expect(page.getByLabel('Параметры фигуры')).toContainText('96 см²')
})

test('Срез проходит от основания до вершины, полуоси при наклоне, цилиндр на схеме', async ({
  page,
}) => {
  await page.goto('/world/section')
  await button(page, 'Поперечное').click()
  const result = page.getByLabel('Размеры поперечного сечения')
  const tilt = ranged(page, 'Наклон от предельного')
  const height = ranged(page, 'Высота от основания')
  await tilt.fill('100')
  await expect(result).toContainText('Эллипс')
  await expect(page.locator('canvas')).toBeVisible()
  await height.fill('100')
  await expect(result).toContainText('Точка')
  await expect(result).toContainText('S = 0 см²')
  await expect(tilt).toHaveCount(0)
  await button(page, 'Цилиндр').click()
  await expect(result).toContainText('28,274')
  await height.fill('50')
  await expect(result).toContainText('28,274')
  await tilt.fill('-100')
  await expect(result).toContainText('3,606 и 3')
  await button(page, 'Схема').click()
  await expect(page.getByRole('img', { name: /вид сечения · Эллипс/ })).toBeVisible()
  await height.fill('0')
  await expect(result).toContainText('Круг')
})

test('Векторы · перенос начала, перетаскивание и управление в проекциях', async ({ page }) => {
  await page.goto('/world/dot3')
  await button(page, 'Сложение').click()
  const output = page.getByLabel('Результат операции')
  await expect(output).toContainText('w = (-3; 3; 6)')
  await page.getByText('Переместить начало P').click()
  await field(page, 'P x').fill('3')
  await expect(page.getByText(/Конец P \+ w = \(0; 3; 6\)/)).toBeVisible()
  await button(page, 'Вычитание').click()
  await expect(output).toContainText('w = (-3; -3; 0)')
  await expect(page.locator('main span:visible').filter({ hasText: /^w$/ })).toBeVisible()
  await button(page, 'Спереди').click()
  const handle = button(page, 'Переместить конец u')
  await handle.hover()
  const { x, y, width, height } = (await handle.boundingBox())!
  await page.mouse.down()
  await page.mouse.move(x + width / 2 + 45, y + height / 2 + 25, { steps: 5 })
  await page.mouse.up()
  await expect(field(page, 'u x')).not.toHaveValue('-3')
  await expect(field(page, 'u z')).not.toHaveValue('3')
  await expect(field(page, 'u y')).toHaveValue('0')
  await button(page, 'Справа').click()
  await handle.press('ArrowRight')
  await expect(field(page, 'u y')).toHaveValue('1')
  await button(page, 'Сверху').click()
  await handle.press('ArrowUp')
  await expect(field(page, 'u y')).toHaveValue('2')
})

test('Треугольник · поворот, ось, плоскость, перенос и возврат к точке', async ({ page }) => {
  await page.goto('/world/move3')
  await button(page, 'Треугольник ABC').click()
  const params = page.getByLabel('Параметры преобразования')
  const action = picker(page, 'Действие над фигурой')
  await picker(page, 'Ось').selectOption('Oy')
  await expect(params).toContainText('B′(1; 1; -4)')
  await action.selectOption('axis')
  await expect(params).toContainText('B′(-4; 1; -1)')
  await action.selectOption('plane')
  await picker(page, 'Плоскость отражения').selectOption('Oyz')
  await expect(params).toContainText('B′(-4; 1; 1)')
  await action.selectOption('shift')
  await field(page, 'v x').fill('9')
  await expect(params).toContainText('B′(13; 3; 2)')
  await expect(page.getByLabel('Сравнение фигур')).toContainText('AB = 3 · A′B′ = 3')
  await expect(page.locator('canvas')).toBeVisible()
  await button(page, 'Точка').click()
  await expect(field(page, 'A x')).toBeVisible()
})

test('Автономный HTML на узком экране без WebGL · четыре опыта и сохранение этапа при возврате', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 760 })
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
  await page.goto('/Math-Lab.html#/world')
  await expect(page.getByText(/3D недоступно/)).toBeVisible()
  await context.setOffline(true)
  const open = async (id: string) => page.locator('a[href="#/world/' + id + '"]').click()
  for (const [id, choice] of [
    ['volume', 'Призма'],
    ['section', 'Поперечное'],
    ['dot3', 'Вычитание'],
    ['move3', 'Треугольник ABC'],
  ] as const) {
    await open(id)
    await button(page, choice).click()
    await expect(page.getByRole('img').first()).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(0)
    for (const tab of ['Расчёты', 'По шагам']) {
      await button(page, tab).click()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        360,
      )
    }
    await button(page, 'Выдвинуть гипотезу').click()
    await page.getByRole('link', { name: 'В комнату' }).click()
  }
  await open('volume')
  await expect(guide(page)).toContainText('Шаг 2 из 8')
  await expect(button(page, 'Призма')).toHaveAttribute('aria-pressed', 'true')
})
