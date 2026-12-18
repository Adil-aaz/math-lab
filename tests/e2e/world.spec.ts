import { expect, test, type Page } from '@playwright/test'

const panorama = (p: Page) => p.getByLabel('Панорама лаборатории')
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const marker = (p: Page, name: string) => p.getByRole('link', { name: 'Открыть «' + name + '»' })
const back = (p: Page) => p.getByRole('link', { name: 'В комнату' }).click()
const names = [
  'Диагональ параллелепипеда',
  'Площади и объёмы',
  'Сечения тел вращения',
  'Длина и угол между векторами',
  'Симметрия и перенос в пространстве',
]
const diagonal = names[0]!
const sections = names[2]!
const constructorTitle = 'Геометрический конструктор'
async function openExperiment(page: Page, name: string) {
  await marker(page, name === diagonal ? constructorTitle : name).click()
  if (name === diagonal) await page.getByRole('link', { name, exact: true }).click()
}

test('Из главного меню запускаются все пять опытов, настройки, вид и самопроверка сохраняются', async ({
  page,
}) => {
  test.setTimeout(75000)
  await page.setViewportSize({ width: 1366, height: 768 })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.getByRole('link', { name: '3D-комната' }).click()
  for (const name of names) {
    await openExperiment(page, name)
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(1)
    await expect(page.locator('canvas')).toBeVisible()
    await expect(
      page
        .locator('main span:visible')
        .filter({ hasText: /^(A|x|r|h|a)( = .*)?$/ })
        .first(),
    ).toBeVisible()
    if (name === diagonal) {
      await button(page, 'Пример 3 × 4 × 12').click()
      await button(page, 'Сверху').click()
      await button(page, 'Не изменится').click()
    } else {
      await button(page, 'Схема').click()
      await expect(page.getByRole('img').first()).toBeVisible()
    }
    await back(page)
    await expect(marker(page, constructorTitle)).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(1)
  }
  await openExperiment(page, diagonal)
  await expect(page.getByRole('textbox', { name: 'Высота h' })).toHaveValue('12')
  await expect(page.locator('main span:visible').filter({ hasText: /^A$/ })).toBeVisible()
  await expect(button(page, 'Сверху')).toHaveAttribute('aria-pressed', 'true')
  await expect(button(page, 'Не изменится')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Верно.', { exact: true })).toBeVisible()
  await back(page)
  await marker(page, sections).click()
  await expect(button(page, 'Схема')).toHaveAttribute('aria-pressed', 'true')
  expect(errors).toEqual([])
})

test('Перемещение и осмотр, переход к станции, возврат на то же место, выбор модели мышью', async ({
  page,
}) => {
  await page.goto('/world')
  const center = marker(page, sections)
  await expect(center).toBeVisible()
  const position = () => center.evaluate((el) => el.getBoundingClientRect().top)
  const y = await position()
  await page.keyboard.down('w')
  await expect.poll(position).toBeGreaterThan(y + 8)
  await page.keyboard.up('w')
  const canvas = panorama(page)
  const { x, y: top, width, height } = (await canvas.boundingBox())!
  const midX = x + width / 2,
    midY = top + height / 2
  await page.mouse.move(midX, midY)
  await page.mouse.down()
  await page.mouse.move(midX + 160, midY, { steps: 5 })
  await page.mouse.up()
  await expect.poll(async () => (await center.boundingBox())?.x ?? 0).toBeLessThan(midX - 140)
  await button(page, 'Все станции').click()
  await button(page, 'Подойти к станции «Векторы»').click()
  const open = page.getByRole('link', { name: /Открыть · Векторы/ })
  await expect(open).toBeVisible()
  await page.keyboard.press('e')
  await expect(page).toHaveURL(/world\/dot3$/)
  await back(page)
  await expect(open).toBeVisible()
  await button(page, 'Ко входу').click()
  await expect(center).toBeVisible()
  await page.mouse.click(midX, midY)
  await expect(page).toHaveURL(/world\/section$/)
  await page.goBack()
  await expect(center).toBeVisible()
})

test('Без WebGL доступны интерактивная схема и исходное занятие', async ({ page }) => {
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
  await expect(page.getByText(/3D недоступно/)).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(5)
  await page.getByRole('link', { name: new RegExp(diagonal) }).click()
  await expect(button(page, 'Схема')).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('textbox', { name: 'Высота h' }).fill('12')
  await expect(page.locator('output')).toContainText('d = 13')
  await back(page)
  await page.getByRole('link', { name: 'К занятию' }).first().click()
  await expect(page).toHaveURL(/space-metrics\/diagonal$/)
  await expect(page.locator('figure')).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('Потеря WebGL в комнате и повторный вход', async ({ page }) => {
  await page.goto('/world')
  await expect(marker(page, sections)).toBeVisible()
  await panorama(page).evaluate((el) => {
    const gl = (el as HTMLCanvasElement).getContext('webgl2')!
    gl.getExtension('WEBGL_lose_context')!.loseContext()
  })
  await expect(page.getByText(/3D недоступно/)).toBeVisible()
  await button(page, 'Повторить запуск 3D').click()
  await expect(marker(page, sections)).toBeVisible()
})

test.describe('Автономная сборка на телефоне', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('Без сети работают сенсорное перемещение, список, эксперимент и возврат', async ({
    page,
    context,
  }) => {
    await page.goto('/Math-Lab.html#/')
    await context.setOffline(true)
    await page.locator('nav a[href="#/world"]').tap()
    const center = marker(page, sections)
    await expect(center).toBeVisible()
    const y = (await center.boundingBox())!.y
    await button(page, 'Вперёд').tap()
    await expect.poll(async () => (await center.boundingBox())!.y).toBeGreaterThan(y)
    await button(page, 'Все станции').tap()
    const menu = page.getByRole('dialog')
    await expect(menu.getByRole('listitem')).toHaveCount(5)
    await menu.getByRole('link', { name: /Симметрия/ }).tap()
    await expect(page.getByRole('heading', { name: names[4] })).toBeVisible()
    await expect(page.locator('canvas')).toBeVisible()
    await button(page, 'Схема').tap()
    await expect(page.getByRole('img', { name: /Схема преобразования/ })).toBeVisible()
    await page.getByRole('link', { name: 'В комнату' }).tap()
    await expect(center).toBeVisible()
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(390)
  })
})
