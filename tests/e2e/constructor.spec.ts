import { expect, test, type Page } from '@playwright/test'

const url = '/world/constructor'
const name = 'Геометрический конструктор'
const choose = (p: Page) => p.getByRole('combobox', { name: 'Выделить элемент' })
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const field = (p: Page, name: string) => p.getByRole('textbox', { name, exact: true })
const marker = (p: Page) => p.getByRole('link', { name: 'Открыть «' + name + '»' })
const diagram = (p: Page) => p.getByRole('img', { name: 'Схема прямоугольного параллелепипеда' })
const ready = async (p: Page) => {
  await expect(p.locator('canvas')).toHaveCount(1)
  await expect(p.locator('main span:visible').filter({ hasText: /^A$/ })).toBeVisible()
}

test('Из комнаты в конструктор, выбор на 3D-модели, масштаб, вращение и возврат', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/world')
  await marker(page).click()
  await expect(page).toHaveURL(/world\/constructor$/)
  await ready(page)
  const canvas = page.locator('canvas')
  const box = (await canvas.boundingBox())!
  const cx = box.width / 2,
    cy = box.height / 2
  // Точки на видимой правой грани, нижнем ребре AB и вершине A в общем виде.
  for (const [dx, dy, element] of [
    [94, 30, 'face:0'],
    [-70, 82, 'edge:0'],
    [-143, 24, 'vertex:0'],
  ] as const) {
    await canvas.click({ position: { x: cx + dx, y: cy + dy } })
    await expect(choose(page)).toHaveValue(element)
  }
  await page.setViewportSize({ width: 1920, height: 1080 })
  await expect
    .poll(async () => (await canvas.boundingBox())!.height)
    .toBeGreaterThan(box.height + 100)
  await page.setViewportSize({ width: 1366, height: 768 })
  await expect.poll(async () => (await canvas.boundingBox())!.height).toBeCloseTo(box.height, 0)
  const vertexX = () =>
    page
      .locator('main span:visible')
      .filter({ hasText: /^A$/ })
      .evaluate((el) => el.getBoundingClientRect().left)
  const x = await vertexX()
  await button(page, 'Приблизить').click()
  await expect.poll(vertexX).toBeLessThan(x - 10)
  await button(page, 'Отдалить').click()
  await expect.poll(vertexX).toBeCloseTo(x, 0)
  await page.mouse.move(box.x + cx, box.y + cy)
  await page.mouse.down()
  await page.mouse.move(box.x + cx + 82, box.y + cy + 31, { steps: 8 })
  await page.mouse.up()
  await expect.poll(vertexX).not.toBeCloseTo(x, 0)
  await expect(choose(page)).toHaveValue('vertex:0')
  await choose(page).selectOption('face:3')
  await expect(page.getByText('6 × 4 = 24 см²')).toBeVisible()
  await field(page, 'Ширина b').fill('2,5')
  await expect(page.getByText('6 × 2,5 = 15 см²')).toBeVisible()
  await expect(page.getByText('V = 45 см³')).toBeVisible()
  await page.getByRole('checkbox', { name: /Диагональ/ }).check()
  await button(page, 'Спереди').click()
  await page.getByRole('link', { name: 'В комнату' }).click()
  await expect(marker(page)).toBeVisible()
  await marker(page).click()
  await ready(page)
  await expect(button(page, 'Спереди')).toHaveAttribute('aria-pressed', 'true')
  await expect(field(page, 'Ширина b')).toHaveValue('2,5')
  await expect(choose(page)).toHaveValue('face:3')
  await expect(page.getByRole('checkbox', { name: /Диагональ/ })).toBeChecked()
})

test('Работа от исследования до самостоятельного построения, ошибок и решения', async ({
  page,
}) => {
  await page.goto(url)
  await ready(page)
  await button(page, 'Изменить размеры').click()
  await expect(choose(page)).toHaveValue('face:3')
  await page.getByRole('slider', { name: /Высота/ }).fill('20')
  await expect(page.getByText('V = 480 см³')).toBeVisible()
  await expect(page.getByText('S = 448 см²')).toBeVisible()
  await button(page, 'Сравнить').click()
  await button(page, 'Стало · c = 19').click()
  await expect(page.getByText('V = 456 см³')).toBeVisible()
  await expect(page.getByText('S = 428 см²')).toBeVisible()
  await button(page, 'Разобрать формулы').click()
  await expect(page.getByText('V = a × b × c')).toBeVisible()
  await page.getByRole('button', { name: /Площадь поверхности/ }).click()
  await expect(page.getByText('S = 2(ab + ac + bc)')).toBeVisible()
  await page.getByRole('button', { name: /Диагональ d/ }).click()
  await expect(page.getByText('d = √(a² + b² + c²)')).toBeVisible()
  await expect(page.getByRole('checkbox', { name: /Диагональ/ })).toBeChecked()
  await button(page, 'Посмотреть пример').click()
  await expect(page.getByText('V = 12 × 12 = 144 см³')).toBeVisible()
  await page.getByRole('button', { name: /2. Площадь поверхности/ }).click()
  await expect(page.getByText('S = 2 × (12 + 36 + 48) = 192 см²')).toBeVisible()
  await page.getByRole('button', { name: /3. Диагональ/ }).click()
  await expect(page.getByText('d = √(25 + 144) = √169 = 13 см')).toBeVisible()
  await button(page, 'Решить задачу').click()
  await expect(page.getByLabel('Расчёты')).toHaveCount(0)
  await expect(page.locator('main')).not.toContainText('√')
  await field(page, 'Объём, см³').fill('16')
  await field(page, 'Площадь поверхности, см²').fill('72')
  await field(page, 'Диагональ, см').fill('81')
  await button(page, 'Проверить ответ').click()
  await expect(page.getByText(/исправьте размеры модели/)).toBeVisible()
  await field(page, 'Длина a').fill('4')
  await field(page, 'Высота c').fill('7')
  await button(page, 'Проверить ответ').click()
  for (const text of ['площадь основания', 'половина поверхности', 'квадрат диагонали'])
    await expect(page.getByRole('status')).toContainText(text)
  await button(page, 'Попробовать ещё раз').click()
  await field(page, 'Объём, см³').fill('112')
  await field(page, 'Площадь поверхности, см²').fill('144')
  await field(page, 'Диагональ, см').fill('9')
  await button(page, 'Проверить ответ').click()
  await expect(page.getByText('Верно! Все три ответа совпали.')).toBeVisible()
  await expect(page.getByText('d = √(4² + 4² + 7²) = 9 см')).toBeVisible()
  await field(page, 'Высота c').fill('6')
  await expect(page.getByText('Верно! Все три ответа совпали.')).toHaveCount(0)
})

test('Потеря WebGL сохраняет размеры. При смене вида старые контексты освобождаются', async ({
  page,
}) => {
  await page.goto(url)
  await ready(page)
  await field(page, 'Длина a').fill('20')
  await choose(page).selectOption('edge:10')
  await page
    .locator('canvas')
    .evaluate((canvas) =>
      (canvas as HTMLCanvasElement)
        .getContext('webgl2')!
        .getExtension('WEBGL_lose_context')!
        .loseContext(),
    )
  await expect(diagram(page)).toBeVisible()
  await expect(choose(page)).toHaveValue('edge:10')
  await expect(page.getByText('V = 240 см³')).toBeVisible()
  for (let i = 0; i < 2; i++) {
    await button(page, '3D').click()
    await ready(page)
    const old = await page.locator('canvas').elementHandle()
    await button(page, 'Схема').click()
    await expect(diagram(page)).toBeVisible()
    await expect
      .poll(() =>
        old!.evaluate((el) => (el as HTMLCanvasElement).getContext('webgl2')!.isContextLost()),
      )
      .toBe(true)
    await old!.dispose()
  }
})

test.describe('Телефон', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('Автономный HTML, выбор станции и управление пальцем', async ({ page, context }) => {
    await page.goto('/Math-Lab.html#/world')
    await context.setOffline(true)
    await button(page, 'Все станции').tap()
    await page
      .getByRole('dialog')
      .getByRole('link', { name: new RegExp(name) })
      .tap()
    await ready(page)
    const box = await page.locator('canvas').boundingBox()
    expect(box!.height).toBeLessThan(330)
    await page.getByRole('slider', { name: /Ширина/ }).fill('2')
    await expect(page.getByText('V = 36 см³')).toBeVisible()
    await page.getByRole('checkbox', { name: /Диагональ/ }).tap()
    await button(page, 'Схема').tap()
    await expect(diagram(page)).toBeVisible()
    await diagram(page).locator('circle[cursor="pointer"]').first().tap()
    await expect(choose(page)).toHaveValue('vertex:0')
    await button(page, 'Изменить размеры').tap()
    await expect(page.getByRole('heading', { name: 'Изменение размеров' })).toBeInViewport()
    await page.setViewportSize({ width: 320, height: 720 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  })
})
test('Без WebGL доступны выбор детали, расчёты на схеме и обычное занятие', async ({ page }) => {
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
  await page.goto('/world')
  await page.getByRole('link', { name: new RegExp(name) }).click()
  await expect(diagram(page)).toBeVisible()
  await choose(page).selectOption('face:2')
  await field(page, 'Ширина b').fill('3')
  await expect(page.getByText('6 × 3 = 18 см²')).toBeVisible()
  await expect(page.getByText('V = 54 см³')).toBeVisible()
  await page.getByRole('link', { name: 'В комнату' }).click()
  await page.getByRole('link', { name: 'К занятию' }).first().click()
  await expect(page.getByRole('figure')).toBeVisible()
})
