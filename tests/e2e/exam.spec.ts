import { test, expect, type Page } from '@playwright/test'
import { papers } from '../../src/exam/bank'
import { duration } from '../../src/exam/session'
const start = async (page: Page) => {
  await page.goto('/exam')
  await page.getByText('Начать тест', { exact: true }).click()
  await expect(page.getByText('Задание 1 из 40', { exact: true })).toBeVisible()
}
const navigate = async (page: Page, i: number) => {
  if (page.viewportSize()!.width <= 960) await page.locator('main summary').click()
  await page.getByRole('button', { name: new RegExp('^Задание ' + i + ' ·') }).click()
  await expect(page.getByText('Задание ' + i + ' из 40', { exact: true })).toBeVisible()
}
const finish = async (page: Page) => {
  await page.getByRole('button', { name: 'Сдать тест' }).click()
  await page.getByText('Подтвердить сдачу').click()
  await expect(page.locator('main h1')).toContainText('Итоги')
}
for (const paper of papers)
  test(
    'Вариант ' + paper.code + ' без таймера от первого до последнего ответа',
    async ({ page }) => {
      test.setTimeout(95000)
      await page.goto('/')
      await page.getByRole('link', { name: 'Ещё', exact: true }).click()
      await page.getByRole('link', { name: 'Пробный тест', exact: true }).click()
      await page.getByRole('button', { name: new RegExp('Вариант ' + paper.code) }).click()
      await page.getByText('Без таймера', { exact: true }).click()
      await page.getByText('Начать тест').click()
      for (const [i, q] of paper.questions.entries()) {
        const area = page.locator('main article')
        await expect(area.locator('h1')).toHaveText(q.prompt)
        if (i >= 25 && i < 30) await expect(area).toContainText(paper.context.title)
        for (const [j, c] of q.solution.entries()) {
          if (q.rows) await area.locator('select').nth(j).selectOption(String(c))
          else await area.locator('input').nth(c).click()
        }
        await expect(area).not.toContainText('Разбор')
        await expect(area).not.toContainText('Подсказка')
        if (i < 39) await page.getByText('Дальше', { exact: true }).click()
      }
      await finish(page)
      await expect(page.getByText('Все ответы даны')).toBeVisible()
      await page.getByText('История тестов').click()
      await expect(page.getByText('Верно 40 из 40')).toBeVisible()
      await expect(
        page.getByRole('button', {
          name: new RegExp('Вариант ' + (paper.code === '01' ? '02' : '01')),
        }),
      ).toHaveAttribute('aria-pressed', 'true')
      await page.getByRole('button', { name: new RegExp('Вариант ' + paper.code) }).click()
      await expect(page.getByText(/будет отмечена как повтор/)).toBeVisible()
    },
  )
test('Телефон · правка, флажок, общий текст, неполная пара и разбор выбора', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await start(page)
  await page.getByRole('radio').nth(2).click()
  await page.getByRole('radio').first().click()
  await page.getByText('Отметить', { exact: true }).click()
  await page.reload()
  await expect(page.getByText('Снять отметку')).toBeVisible()
  await expect(page.getByRole('radio').first()).toBeChecked()
  await page.getByText('Сбросить ответ').click()
  await expect(page.getByRole('radio').first()).not.toBeChecked()
  await navigate(page, 26)
  await expect(page.locator('article')).toContainText('48 м ограждения')
  await navigate(page, 31)
  await page.getByRole('checkbox').first().click()
  await page.getByRole('checkbox').nth(1).click()
  await expect(page.getByRole('checkbox').nth(1)).toBeChecked()
  await navigate(page, 36)
  await page.locator('article select').first().selectOption('1')
  await page.getByText('Сдать тест').click()
  await expect(page.getByRole('dialog')).toContainText('39')
  await page.getByText('Вернуться к тесту').click()
  await page.reload()
  await expect(page.locator('article select').first()).toHaveValue('1')
  await finish(page)
  await expect(page.getByText('Неполная работа')).toBeVisible()
  await navigateReview(page, 31)
  await expect(page.locator('article')).toContainText('Лишний выбор — π')
  await expect(page.locator('article')).toContainText('Не выбрано — 0,125')
  await navigateReview(page, 36)
  await expect(page.locator('article')).toContainText('нет ответа')
  await expect(page.locator('article')).not.toContainText('undefined')
})
async function navigateReview(page: Page, i: number) {
  await page.locator('main summary').click()
  await page.getByRole('button', { name: new RegExp('^Задание ' + i + ' ·') }).click()
  await expect(page.locator('article')).toContainText('Разбор')
}
test('Таймер продолжает идти при выходе и сдаёт ответы на границе 80 минут', async ({ page }) => {
  const time = Date.parse('2026-12-15T01:00:00Z')
  await page.clock.setFixedTime(new Date(time))
  await start(page)
  await page.getByRole('radio').first().click()
  await expect(page.getByRole('radio').first()).toBeChecked()
  await page.goto('/settings')
  await page.clock.setFixedTime(new Date(time + duration - 1))
  await page.goto('/exam')
  await page.getByText('Продолжить тест').click()
  await expect(page.getByRole('timer')).toHaveText('00:01')
  await page.clock.setFixedTime(new Date(time + duration))
  await expect(page.getByText(/Время истекло/)).toBeVisible()
  await expect(page.getByText('Неполная работа')).toBeVisible()
  await page.reload()
  await expect(page.getByText(/Время истекло/)).toBeVisible()
  await expect(page.getByRole('radio')).toHaveCount(0)
})
