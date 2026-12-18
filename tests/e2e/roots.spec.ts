import { expect, test } from '@playwright/test'
import { rootTasks, stageNames, stages } from '../../src/roots/model'
test('LEARN-01 · весь путь с восстановлением позиции, черновиком и разбором ошибок', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('/Math-Lab.html')
  await page.getByText('Начать обучение', { exact: true }).click()
  await page.getByRole('link', { name: /Площадь и сторона/ }).click()
  const slider = page.getByRole('slider')
  await slider.fill('20')
  await expect(page.locator('output')).toContainText('≈ 4,472')
  await page.getByRole('link', { name: '← Главная', exact: true }).click()
  await page.reload()
  await page.getByText('Продолжить обучение').click()
  await expect(page).toHaveURL(/square-root\/area$/)
  for (const stage of stages.slice(2, 9)) {
    await page.getByRole('link', { name: stageNames[stages.indexOf(stage)] + ' →' }).click()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  }
  for (const q of rootTasks) {
    if (q.guided) {
      await page.getByText('Подсказка', { exact: true }).click()
      await expect(page.getByText(q.hint, { exact: true })).toBeVisible()
    } else await expect(page.getByText('Подсказка', { exact: true })).toHaveCount(0)
    const wrong = (q.solution[0]! + 1) % q.choices.length
    await page.getByRole('radio').nth(wrong).click()
    await page.reload()
    await expect(page.getByRole('radio').nth(wrong)).toBeChecked()
    await page.getByRole('button', { name: 'Проверить', exact: true }).click()
    await expect(page.getByText(q.feedback[wrong]!, { exact: true })).toBeVisible()
    await page.getByText('Решить ещё раз').click()
    await page.getByRole('radio').nth(q.solution[0]!).click()
    await page.getByRole('button', { name: 'Проверить', exact: true }).click()
    await page.getByRole('link', { name: 'Дальше', exact: true }).click()
  }
  await expect(page.getByRole('heading', { name: 'Итоги урока' })).toBeVisible()
  await page.getByText('Журнал попыток', { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'История попыток · 8' })).toBeVisible()
})

test('LEARN-01 · копия с попыткой и черновиком восстанавливается в чистом профиле', async ({
  page,
  browser,
}) => {
  await page.goto('/lesson/square-root/practice-side')
  await page.getByText('Подсказка', { exact: true }).click()
  await page.getByRole('radio').nth(0).click()
  await page.getByRole('button', { name: 'Проверить', exact: true }).click()
  await page.getByText('Дальше', { exact: true }).click()
  await page.getByRole('radio').nth(2).click()
  await expect(page.getByRole('radio').nth(2)).toBeChecked()
  await page.goto('/settings')
  const dl = page.waitForEvent('download')
  await page.getByText('Скачать копию', { exact: true }).click()
  const file = await (await dl).path()
  const other = await browser.newPage()
  try {
    await other.goto('http://127.0.0.1:4173/settings')
    await other.locator('input[type=file]').setInputFiles(file)
    await other.getByText('Заменить данные', { exact: true }).click()
    await expect(other.getByRole('status')).toContainText('Данные восстановлены')
    await other.goto('http://127.0.0.1:4173/')
    await other.getByText('Продолжить обучение', { exact: true }).click()
    await expect(other.getByRole('radio').nth(2)).toBeChecked()
    await other.goto('http://127.0.0.1:4173/practice/journal')
    await expect(other.getByRole('heading', { name: 'История попыток · 1' })).toBeVisible()
    await expect(other.getByText(/с подсказкой/).first()).toBeVisible()
  } finally {
    await other.close()
  }
})
