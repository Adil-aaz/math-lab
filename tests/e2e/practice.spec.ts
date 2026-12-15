import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

async function download(page: Page, name = 'Скачать копию') {
  const event = page.waitForEvent('download')
  await page.getByRole('button', { name, exact: true }).click()
  return JSON.parse(readFileSync(await (await event).path(), 'utf8'))
}
async function upload(page: Page, file: unknown) {
  await page
    .locator('input[type=file]')
    .setInputFiles({
      name: 'copy.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(file)),
    })
  await expect(page.getByRole('dialog')).toBeVisible()
}
test('помощь и черновик переживают перезапуск, повтор и пропуск не заменяют первую попытку', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Практика', exact: true }).click()
  const check = page.getByRole('button', { name: 'Проверить' })
  await expect(check).toBeDisabled()
  await page.getByRole('radio').first().click()
  await expect(check).toBeEnabled()
  await page.getByRole('button', { name: 'Подсказка' }).click()
  await expect(page.getByText(/Выделите под/)).toBeVisible()
  await page.reload()
  await expect(page.getByRole('radio').first()).toBeChecked()
  await expect(page.getByText(/Выделите под/)).toBeVisible()
  await check.click()
  await expect(page.locator('article')).toContainText('Есть ошибка')
  await page.reload()
  await page.getByText('Ещё раз').click()
  await page.getByRole('radio').nth(1).click()
  await check.click()
  await expect(page.locator('article')).toContainText('Верно')
  await page.getByText('Дальше').click()
  await page.getByRole('button', { name: 'Пропустить' }).click()
  await expect(page.locator('article')).toContainText('Пропущено')
  await page.getByText('Журнал практики').click()
  await expect(page.locator('details')).toHaveCount(3)
  await page.goto('/settings')
  const full = await download(page)
  expect(full.version).toBe(3)
  expect(
    full.ent.attempts.map((a: { number: number; hint: boolean; result: string }) => [
      a.number,
      a.hint,
      a.result,
    ]),
  ).toEqual([
    [1, true, 'incorrect'],
    [2, false, 'correct'],
    [1, false, 'skipped'],
  ])
})
test('телефон, пять вопросов с общим условием, лишние и пропущенные варианты, пары', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/practice/row-four')
  const check = page.getByRole('button', { name: 'Проверить' })
  for (const i of [2, 1, 2, 0, 3]) {
    await expect(page.locator('article')).toContainText('В первом ряду')
    await page.getByRole('radio').nth(i).click()
    await check.click()
    await expect(page.locator('article')).toContainText('Верно')
    await page.getByText('Дальше').click()
  }
  await page.getByRole('checkbox').first().click()
  await check.click()
  await expect(page.getByText('Лишний выбор — −5')).toBeVisible()
  await expect(page.getByText('Не выбрано — −3, 0, 2')).toBeVisible()
  await page.getByText('Дальше').click()
  const pairs = page.locator('article select')
  await pairs.first().selectOption('2')
  await expect(check).toBeDisabled()
  await pairs.nth(1).selectOption('1')
  await pairs.nth(2).selectOption('3')
  await check.click()
  await expect(page.locator('article')).toContainText('Верно')
  await expect(page.getByText(/верная пара/)).toHaveCount(3)
  await page.getByRole('link', { name: 'К журналу' }).click()
  await expect(page.locator('details')).toHaveCount(7)
})
test('полное восстановление v3, безопасный перенос v1/v2 и состояние до замены', async ({
  page,
}) => {
  await page.goto('/program/2026/topic/radicals')
  await page.getByLabel('Моя заметка').fill('Түбір\nМой вопрос')
  await expect(page.getByText('Сохранено в браузере')).toBeVisible()
  await page.goto('/practice')
  await page.getByRole('button', { name: 'Пропустить' }).click()
  await page.getByText('Дальше').click()
  await page.getByRole('radio').first().click()
  await expect(page.getByRole('button', { name: 'Проверить' })).toBeEnabled()
  await page.goto('/settings')
  const full = await download(page)
  expect(full.ent.notes[0].note).toEqual('Түбір\nМой вопрос')
  expect(full.ent.drafts).toHaveLength(1)
  await page.locator('input[type=file]').setInputFiles('tests/fixtures/phase1.json')
  await page.getByRole('button', { name: 'Объединить записи' }).click()
  await expect(page.getByRole('status')).toContainText('восстановлены')
  const archive = await download(page, 'Скачать архив v2')
  expect(archive.version).toBe(2)
  expect(archive.ent).toBeUndefined()
  archive.progress.visits[0].note = 'Другой текст'
  await upload(page, archive)
  await expect(page.getByRole('dialog')).toContainText('Другой текст')
  await page.getByText('Объединить записи').click()
  await expect(page.getByRole('dialog')).toBeHidden()
  const merged = await download(page)
  expect(merged.ent).toEqual(full.ent)
  expect(merged.progress.visits[0].note).toBe('Что означает знак ×?')
  await upload(page, full)
  await page.getByText('Заменить данные').click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.reload()
  const restored = await download(page)
  expect(restored.progress).toEqual(full.progress)
  expect(restored.ent).toEqual(full.ent)
  const undo = await download(page, 'Скачать состояние до последнего восстановления')
  expect(undo.progress).toEqual(merged.progress)
  await page.goto('/program/2026/topic/radicals')
  await expect(page.getByLabel('Моя заметка')).toHaveValue('Түбір\nМой вопрос')
})
