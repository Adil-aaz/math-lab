import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

const path = '/lesson/course/solid-figures/section'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const practice = (page: Page) => page.getByRole('region', { name: 'Практика без вариантов' })
const field = (page: Page) => practice(page).getByRole('textbox')
async function submit(page: Page, n: string) {
  await field(page).fill(n)
  await button(page, 'Проверить число').click()
}
async function next(page: Page) {
  await practice(page)
    .getByRole('button', { name: /^(Следующая задача|Продолжить)$/ })
    .click()
}
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
}
async function backup(page: Page) {
  await page.goto('/settings')
  const data = page.waitForEvent('download')
  await button(page, 'Скачать копию').click()
  const { ent, progress } = JSON.parse(readFileSync(await (await data).path(), 'utf8'))
  return { ent, progress }
}
test('Шесть рисунков и переход от площадей на схеме к тем же размерам в лаборатории', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 760 })
  await page.goto(path)
  const guide = page.getByRole('region', { name: 'Урок о сечениях' })
  const names = [
    'Центр и край',
    'Половина и удвоение',
    'Как измерить площадь',
    'Две равные части',
    'Прямой угол',
    'Теорема Пифагора',
  ]
  for (const [index, answer] of [1, 0, 2, 1, 0, 2].entries()) {
    await expect(guide.getByRole('img', { name: names[index] })).toBeVisible()
    await guide
      .getByRole('group', { name: 'Варианты ответа' })
      .getByRole('button')
      .nth(answer)
      .click()
    await fits(page)
    await button(page, index === 5 ? 'К фигурам' : 'Дальше').click()
  }
  await button(page, 'Площадь').click()
  const r = page.getByRole('slider', { name: 'Радиус основания' })
  const h = page.getByRole('slider', { name: 'Высота тела' })
  const area = guide.getByLabel('Расчёт площади')
  await expect(area).toContainText('6 × 4 ÷ 2 = 12 см²')
  await button(page, 'Дополнить до прямоугольника').click()
  await expect(guide.getByRole('img', { name: /Сравнение осевых/ })).toBeVisible()
  for (const [a, b] of [
    [1, 8],
    [8, 1],
    [8, 8],
    [5, 6],
  ] as const) {
    await r.fill(String(a))
    await h.fill(String(b))
    await expect(guide.locator('figure svg text')).toHaveText(['d = ' + 2 * a, 'h = ' + b])
    await expect(area).toContainText('Конус · ' + 2 * a + ' × ' + b + ' ÷ 2 = ' + a * b + ' см²')
    await expect(area).toContainText('Цилиндр · ' + 2 * a + ' × ' + b + ' = ' + 2 * a * b + ' см²')
    await fits(page)
  }
  await button(page, 'Сравнить с цилиндром').click()
  await expect(area).toContainText('2r × h = 60 см²')
  await guide.getByRole('link', { name: /Открыть 3D/ }).click()
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.getByLabel('Измерения сечения')).toContainText('S = 60')
  await button(page, 'Схема').click()
  await expect(page.getByRole('img', { name: 'Осевое сечение цилиндра' })).toContainText('d = 10')
})

test('Ответы с первой попытки и объяснение метода без подсказок, офлайн на 320 пикселях', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('/Math-Lab.html#' + path)
  await context.setOffline(true)
  await button(page, '5. Практика').click()
  const panel = practice(page)
  for (const n of ['56', '15', '120', '25']) {
    await fits(page)
    await expect(panel.getByRole('img')).toHaveCount(0)
    if (n === '25') await expect(button(page, 'Подсказка')).toHaveCount(0)
    await submit(page, n)
    if (n === '25') {
      await expect(panel).not.toContainText('Разбор по шагам')
      await expect(button(page, 'Продолжить')).toHaveCount(0)
      await button(page, 'Площадь прямоугольника, делённая на диаметр').click()
    }
    await expect(panel).toContainText('Разбор по шагам')
    await fits(page)
    await next(page)
  }
  await expect(panel.getByText('С первой попытки', { exact: true })).toHaveCount(4)
  await button(page, 'Пройти те же задачи заново').click()
  await expect(field(page)).toHaveValue('')
  await expect(panel).toContainText('Задача 1 из 4')
})

test('Исправление, запрос помощи и неверное обоснование приводят к разным новым задачам. Журнал сохраняет только контроль', async ({
  page,
}) => {
  const before = await backup(page)
  await page.goto(path)
  await button(page, '5. Практика').click()
  const panel = practice(page)
  for (const raw of ['', '-5', '0', '56 см', '5e1']) {
    await field(page).fill(raw)
    await expect(button(page, 'Проверить число')).toBeDisabled()
  }
  await submit(page, '28')
  await expect(panel).toContainText('половины среза')
  await button(page, 'Показать разбор').click()
  await expect(panel).toContainText('8 × 7 = 56 см²')
  await submit(page, '56,0')
  await next(page)
  await button(page, 'Подсказка').click()
  await expect(panel.getByRole('img')).toBeVisible()
  await field(page).fill('15')
  await button(page, '3. Примеры').click()
  await button(page, '5. Практика').click()
  await expect(field(page)).toHaveValue('15')
  await button(page, 'Проверить число').click()
  await next(page)
  await submit(page, '120')
  await next(page)
  await submit(page, '25')
  await button(page, 'Диагональ прямоугольника').click()
  await expect(panel).toContainText('длиннее высоты')
  await expect(button(page, 'Продолжить')).toHaveCount(0)
  await button(page, 'Площадь прямоугольника, делённая на диаметр').click()
  await next(page)
  await expect(panel).toContainText('2,5 см')
  await expect(button(page, 'Подсказка')).toHaveCount(0)
  await submit(page, '40')
  await next(page)
  await expect(panel).toContainText('радиус 20 см')
  await submit(page, '841')
  await expect(panel).toContainText('квадрат длины')
  await submit(page, '29')
  await next(page)
  await expect(panel).toContainText('Площадь осевого сечения цилиндра 120 см²')
  await submit(page, '13')
  await button(page, 'Площадь прямоугольника, делённая на диаметр').click()
  await next(page)
  await expect(panel.getByRole('listitem')).toHaveText([
    /Площадь среза цилиндра.*Самостоятельно на новых данных/,
    /Образующая конуса.*С разбором/,
    /Площадь среза конуса.*С первой попытки/,
    /Связь двух сечений.*Самостоятельно на новых данных/,
  ])
  await button(page, 'Повторить поиск образующей').click()
  await expect(page.getByText(/Диаметр основания конического шатра/)).toBeVisible()
  await button(page, '5. Практика').click()
  await expect(panel).toContainText('Итоги практики')
  expect(await backup(page)).toEqual(before)
  await page.goto(path)
  await button(page, '5. Практика').click()
  await page.getByRole('link', { name: 'Задача C', exact: true }).click()
  await expect(button(page, 'Подсказка')).toHaveCount(0)
  await page.getByRole('radio').first().click()
  await button(page, 'Проверить').click()
  await expect(page.getByText('Разбор', { exact: true })).toBeVisible()
  await page.reload()
  const after = await backup(page)
  expect(after.ent.attempts).toHaveLength(1)
  expect(after.ent.attempts[0].task).toBe('course-section-control-C')
})

test('Самостоятельная работа на повторе после подмены высоты образующей', async ({ page }) => {
  await page.goto(path)
  await button(page, '5. Практика').click()
  for (const n of ['56', '15']) {
    await submit(page, n)
    await next(page)
  }
  await submit(page, '255')
  await expect(practice(page)).toContainText('наклонная сторона')
  await submit(page, '120')
  await next(page)
  await submit(page, '25')
  await button(page, 'Площадь прямоугольника, делённая на диаметр').click()
  await next(page)
  await expect(practice(page)).toContainText('диаметр основания 24')
  await submit(page, '192')
  await next(page)
  await expect(practice(page)).toContainText('Итоги практики')
})
