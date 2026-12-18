import { test, expect, type Page } from '@playwright/test'
import { base, group, type Question } from '../../src/quadratics/questions'

async function solve(page: Page, q: Question) {
  const article = page.locator('article')
  await expect(article.locator('h2')).toHaveText(q.prompt)
  for (const [i, answer] of q.solution.entries()) {
    if (q.rows) await article.locator('select').nth(i).selectOption(String(answer))
    else await article.locator('input').nth(answer).click()
  }
  await article.getByRole('button', { name: 'Проверить', exact: true }).click()
  await expect(article.locator('[data-result=correct]')).toHaveText('Верно')
}

test('с главной через ошибку к новому вопросу, формуле, графику и двум методам', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Все темы', exact: true }).click()
  await page.getByRole('searchbox').fill('квадратные уравнения')
  await page
    .getByRole('navigation', { name: 'Найденные уроки' })
    .getByRole('link', { name: /Квадратные уравнения/ })
    .click()
  await page.getByRole('radio').first().click()
  await page.getByText('Проверить', { exact: true }).click()
  await expect(page.locator('article')).toContainText('Есть ошибка')
  await page.locator('article').getByText('Откуда формула').click()
  await expect(page.locator('article')).toContainText('квадрат суммы')
  await page.getByText('К вопросу', { exact: true }).click()
  await page.getByText('Проверить шаг').click()
  await expect(page.locator('article')).toContainText('Дополнительный вопрос')
  await page.getByRole('radio').nth(2).click()
  await page.getByText('Проверить', { exact: true }).click()
  await expect(page.locator('article')).toContainText('Верно')
  await page.getByText('Дальше').click()
  await solve(page, group('entry')[1]!)
  await page.getByText('Дальше').click()
  await solve(page, group('entry')[2]!)
  await page.getByText('К объяснению').click()
  await page.locator('article').getByText('График и корни').click()
  await expect(page.getByText('Два разных корня', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'c = 4' }).click()
  await expect(page.getByText('Один корень', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'c = 5' }).click()
  await expect(page.getByText('Действительных корней нет', { exact: true })).toBeVisible()
  await page.locator('article').getByText('Два метода').click()
  for (let i = 0; i < 3; i++) await page.getByText('Следующий шаг').click()
  await page.getByText('Второй пример').click()
  for (let i = 0; i < 3; i++) await page.getByText('Следующий шаг').click()
  await expect(page.locator('article')).toContainText('Ни один корень не потерян')
})
test('тема 05, тренировка с подсказкой, перезапуск, журнал и заметки', async ({ page }) => {
  await page.goto('/program/2026/topic/algebraic')
  await page.getByRole('link', { name: 'Квадратные уравнения', exact: true }).click()
  await page.getByRole('navigation', { name: 'План занятия' }).getByText('Практика A, B, C').click()
  await page.getByLabel('Моя заметка').fill('Виет · Түбір')
  await expect(page.getByText('Сохранено в браузере')).toBeVisible()
  await page.getByText('Подсказка', { exact: true }).click()
  await expect(page.locator('article')).toContainText('Сравните с')
  await page.reload()
  for (const q of group('training')) {
    await solve(page, q)
    if (q !== group('training').at(-1)) await page.getByText('Дальше').click()
  }
  await page.getByText('Журнал', { exact: true }).click()
  await expect(page.locator('details')).toHaveCount(3)
  await expect(page.getByText('Виет · Түбір')).toBeVisible()
  await page.locator('summary').last().click()
  await page.locator('details').last().getByText('К примеру').click()
  await expect(page.locator('article')).toContainText('Полный квадрат')
  await expect(page.getByLabel('Моя заметка')).toHaveValue('Виет · Түбір')
})
test('мобильная самостоятельная работа и повтор на границе 72 часов', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const start = new Date('2026-12-14T11:00:00Z').getTime()
  await page.clock.setFixedTime(new Date(start))
  await page.goto(base + '/quad-later-a')
  await expect(page.locator('article')).toContainText('Отложенная проверка')
  await page.getByRole('combobox', { name: 'План занятия' }).selectOption('control')
  for (const q of group('control')) {
    await expect(page.getByRole('button', { name: 'Подсказка' })).toHaveCount(0)
    await solve(page, q)
    await page.getByText(q === group('control').at(-1) ? 'К повторению' : 'Дальше').click()
  }
  await expect(page.locator('article')).toContainText('откроются')
  await page.clock.setFixedTime(new Date(start + 259200000 - 1))
  await page.reload()
  await expect(page.locator('article')).toContainText('откроются')
  await page.clock.setFixedTime(new Date(start + 259200000))
  await page.reload()
  for (const q of group('review')) {
    await solve(page, q)
    await page.getByText(q === group('review').at(-1) ? 'К итогам' : 'Дальше').click()
  }
  await expect(page.locator('article')).toContainText('Итоги занятия')
  await expect(page.locator('article [data-result=correct]')).toHaveCount(7)
})
