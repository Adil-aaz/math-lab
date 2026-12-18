import { expect, test, type Page } from '@playwright/test'
import { sets } from '../../src/diagnostics/bank'

async function answer(page: Page, i: number) {
  await page.getByRole('radio').nth(i).click()
  await page.getByRole('button', { name: 'Проверить', exact: true }).click()
  await expect(page.getByText('Разбор', { exact: true })).toBeVisible()
}
test('все три части обзора и 18 отдельных рекомендаций', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto('/')
  await page.getByRole('link', { name: 'Ещё', exact: true }).click()
  await page.getByRole('link', { name: 'Диагностика', exact: true }).click()
  await page.getByText('Начать · 01').click()
  for (const { main: q } of sets) {
    await expect(page.getByText(q.expression!, { exact: true })).toBeVisible()
    await answer(page, q.solution[0]!)
    await page.getByRole('link', { name: q.number === 18 ? 'К маршруту' : /Дальше ·/ }).click()
  }
  await expect(page.locator('main article')).toHaveCount(18)
  await page.reload()
  await expect(page.locator('main article')).toHaveCount(18)
  await page.getByText('К обзору', { exact: true }).click()
  await expect(page.getByText('Пройдено вопросов — 18 из 18')).toBeVisible()
})
test('подсказка, пропуск, приоритет и отложенная тема сохраняются на узком экране', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/diagnostics/diag-radicals-0-0')
  await page.getByText('Подсказка', { exact: true }).click()
  await expect(page.getByText(/Вынесите из корней/)).toBeVisible()
  await page.reload()
  await expect(page.getByText(/Вынесите из корней/)).toBeVisible()
  await answer(page, 1)
  await expect(page.getByText('Проверить без помощи')).toBeVisible()
  await page.getByText('Дальше · 02').click()
  await page.getByText('Пропустить', { exact: true }).click()
  await page.getByLabel('Причина пропуска').selectOption('time')
  await page.getByText('Подтвердить пропуск').click()
  await expect(page.getByText('Недостаточно данных')).toBeVisible()
  await page.getByText('Журнал', { exact: true }).click()
  await expect(page.getByText('Не хватило времени')).toBeVisible()
  await page.goto('/diagnostics/route')
  await page.getByLabel('Приоритетная тема').selectOption('algebraic')
  const first = page.locator('main article').first()
  await expect(first).toContainText('Ваш приоритет')
  await first.getByText('Отложить').click()
  await expect(first).not.toContainText('Ваш приоритет')
  await page.reload()
  await page.getByText('Вернуть в маршрут').click()
  await expect(first).toContainText('Ваш приоритет')
  await expect(first.locator('h2')).toContainText('05')
})
test('две ошибки на знаки ведут к скобкам и обратно к другому уравнению', async ({ page }) => {
  await page.goto('/program/2026/topic/algebraic')
  await page.getByText('Проверить навыки темы').click()
  for (const i of [0, 3, 0, 1]) {
    await page.getByText('Открыть вопрос', { exact: true }).click()
    await answer(page, i)
  }
  await page.getByText('К степеням').click()
  await expect(page.getByText('Почему нужны скобки')).toBeVisible()
  await page.getByText('Вернуться к уравнению').click()
  await expect(page.getByText('2x² − 7x + 3 = 0')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Подсказка' })).toHaveCount(0)
})
