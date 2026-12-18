import { expect, test, chromium } from '@playwright/test'

test('размер текста и заметки сохраняются после перезапуска браузера', async ({
  baseURL,
}, testInfo) => {
  const launch = () =>
    chromium.launchPersistentContext(testInfo.outputPath('profile'), {
      ...testInfo.project.use.launchOptions,
      baseURL,
    })
  const first = await launch()
  try {
    const page = await first.newPage()
    await page.goto('/settings')
    await page.getByRole('button', { name: 'Крупный', exact: true }).click()
    await expect(page.locator('html')).toHaveAttribute('data-size', 'large')
    await page.goto('/learn/arrays')
    await page.getByLabel('Моя заметка').fill('Личная запись')
    await expect(page.getByText('Сохранено в браузере')).toBeVisible()
  } finally {
    await first.close()
  }
  const second = await launch()
  try {
    const page = await second.newPage()
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-size', 'large')
    await page.getByRole('link', { name: 'Ещё', exact: true }).click()
    await page.getByRole('link', { name: 'Архив', exact: true }).click()
    await page.getByRole('link', { name: /Архив планов/ }).click()
    await expect(page.getByLabel('Моя заметка')).toHaveValue('Личная запись')
  } finally {
    await second.close()
  }
})

test('скачивание, отмена замены, подтверждение и восстановление', async ({ page }) => {
  await page.goto('/learn/arrays')
  await page.getByLabel('Моя заметка').fill('Көбейткіш')
  await expect(page.getByText('Сохранено в браузере')).toBeVisible()
  await page.getByRole('link', { name: 'Ещё', exact: true }).click()
  await page.getByRole('link', { name: 'Настройки' }).click()
  const download = page.waitForEvent('download')
  await page.getByText('Скачать копию').click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/^math-lab-.*\.json$/)
  const path = await file.path()
  await page.getByRole('link', { name: 'Ещё', exact: true }).click()
  await page.getByRole('link', { name: 'Архив', exact: true }).click()
  await page.getByRole('link', { name: /Архив планов/ }).click()
  await page.getByLabel('Моя заметка').fill('После копирования')
  await expect(page.getByText('Сохранено в браузере')).toBeVisible()
  await page.getByRole('link', { name: 'Ещё', exact: true }).click()
  await page.getByRole('link', { name: 'Настройки' }).click()
  await page.getByText('Очень крупный').click()
  await expect(page.locator('html')).toHaveAttribute('data-size', 'extra')
  async function selectFile() {
    const chooser = page.waitForEvent('filechooser')
    await page.getByText('Загрузить копию').click()
    await (await chooser).setFiles(path)
    await expect(page.getByRole('dialog')).toBeVisible()
  }
  await selectFile()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-size', 'extra')
  await selectFile()
  await page.getByText('Заменить данные', { exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Данные восстановлены')
  await expect(page.locator('html')).toHaveAttribute('data-size', 'normal')
  await page.getByRole('link', { name: 'Ещё', exact: true }).click()
  await page.getByRole('link', { name: 'Архив', exact: true }).click()
  await page.getByRole('link', { name: /Архив планов/ }).click()
  await expect(page.getByLabel('Моя заметка')).toHaveValue('Көбейткіш')
})

test('ошибочный файл отклоняется до подтверждения', async ({ page }) => {
  await page.goto('/settings')
  await page.getByText('Очень крупный').click()
  await expect(page.locator('html')).toHaveAttribute('data-size', 'extra')
  await page.locator('input[type=file]').setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"broken":'),
  })
  await expect(page.getByRole('alert')).toContainText('Данные не изменены')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-size', 'extra')
})

test('старая копия сохраняет многострочную заметку, размер шрифта и место в архиве', async ({
  page,
}) => {
  await page.goto('/settings')
  await page.locator('input[type=file]').setInputFiles('tests/fixtures/phase1.json')
  await expect(page.getByRole('dialog')).toContainText('копия первой версии')
  await page.getByRole('button', { name: 'Объединить записи' }).click()
  await expect(page.getByRole('status')).toContainText('Данные восстановлены')
  await expect(page.locator('html')).toHaveAttribute('data-size', 'extra')
  await page.goto('/learn')
  await expect(page.getByLabel('Моя заметка')).toHaveValue('Что означает знак ×?')
  await page.getByRole('link', { name: 'Назад' }).click()
  await expect(page.getByLabel('Моя заметка')).toHaveValue('Строки и столбцы\nКөбейту')
})
