import { test, expect, type Page } from '@playwright/test'
import {
  lessons,
  levels,
  exercise,
  exercisePath,
  lessonPath,
  skillPath,
  type Exercise,
} from '../../src/course/bank'
async function answer(page: Page, q: Exercise) {
  const article = page.locator('article')
  await expect(article.locator('h1')).toHaveText(q.prompt)
  for (const [i, choice] of q.solution.entries()) {
    if (q.rows) await article.locator('select').nth(i).selectOption(String(choice))
    else await article.locator('input').nth(choice).click()
  }
  await article.getByRole('button', { name: 'Проверить', exact: true }).click()
  await expect(article.getByText('Разбор', { exact: true })).toBeVisible()
  await expect(article.locator('[data-result=correct]').first()).toHaveText('Верно')
}
for (const unit of lessons) {
  test('Тема ' + unit.topic.number + ' · вход и занятия по всем навыкам', async ({ page }) => {
    await page.goto('/program/2026/topic/' + unit.topic.id)
    await page.getByText('Занятия по теме', { exact: true }).click()
    await expect(page.locator('main h1')).toHaveText(unit.topic.title)
    for (const s of unit.skills) {
      const item = page
        .locator('main article section')
        .filter({ has: page.getByText(s.name, { exact: true }) })
      await item.getByText('К занятию', { exact: true }).click()
      await expect(page.locator('h1')).toHaveText(s.name)
      await page.getByText('Показать первый шаг').first().click()
      await expect(page.getByText('Следующий шаг')).toBeVisible()
      await page.getByText('Входной вопрос', { exact: true }).click()
      await answer(page, exercise(s, 'entry'))
      await page.getByText('К объяснению', { exact: true }).click()
      await page.goto(lessonPath(unit.topic.id))
    }
  })
}
test('Самостоятельная работа и повтор ровно через 72 часа', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const start = Date.parse('2026-12-14T04:00:00Z')
  await page.clock.setFixedTime(new Date(start))
  const skill = lessons[12]!.skills[2]!
  const review = exercisePath(exercise(skill, 'review'))
  await page.goto(review)
  await expect(page.getByText('Повторение пока закрыто')).toBeVisible()
  await page.goto(exercisePath(exercise(skill, 'control')))
  for (const l of levels) {
    await expect(page.getByText('Подсказка', { exact: true })).toHaveCount(0)
    await answer(page, exercise(skill, 'control', l))
    if (l !== 'C') await page.getByRole('link', { name: /Самостоятельная работа ·/ }).click()
  }
  await page.clock.setFixedTime(new Date(start + 259199999))
  await page.goto(review)
  await expect(page.getByText('Повторение пока закрыто')).toBeVisible()
  await page.clock.setFixedTime(new Date(start + 259200000))
  await page.goto('/diagnostics/route')
  await page.getByText('К повторению', { exact: true }).click()
  await answer(page, exercise(skill, 'review'))
})
test('Подсказка, ошибка, новый пример, запись и журнал', async ({ page }) => {
  const s = lessons[0]!.skills[0]!
  const q = exercise(s, 'train')
  await page.goto(exercisePath(q))
  await page.getByLabel('Моя заметка').fill('Корни')
  await expect(page.getByText('Сохранено в браузере')).toBeVisible()
  await page.getByText('Подсказка', { exact: true }).click()
  await expect(page.getByText(q.hint, { exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByText(q.hint, { exact: true })).toBeVisible()
  await page
    .getByRole('radio')
    .nth((q.solution[0]! + 1) % 4)
    .click()
  await page.getByText('Проверить', { exact: true }).click()
  await page.getByText('Новая задача · A').click()
  await answer(page, exercise(s, 'repair'))
  await expect(page.getByLabel('Моя заметка')).toHaveValue('Корни')
  await page.goto('/practice/journal')
  const first = page.locator('details').last()
  await first.locator('summary').click()
  await first.getByText('К примеру').click()
  await expect(page.locator('article')).toContainText('с подсказкой')
})
test('Проверка нескольких ответов и сопоставления', async ({ page }) => {
  for (const s of [lessons[3]!.skills[0]!, lessons[14]!.skills[2]!]) {
    const q = exercise(s, 'control', 'C')
    await page.goto(exercisePath(q))
    await answer(page, q)
  }
})
test('Пересечение промежутков, одна точка и пустое множество', async ({ page }) => {
  await page.goto(skillPath('combined-inequalities', lessons[10]!.skills[0]!))
  const lo = page.getByRole('slider').first()
  await lo.fill('3')
  await expect(page.locator('output')).toContainText('∅')
  await page.getByRole('checkbox').first().check()
  await expect(page.locator('output')).toContainText('единственная точка 3')
})

test('Поворот, наклон касательной и диагональ меняются при движении ползунков', async ({
  page,
}) => {
  for (const [name, value, text] of [
    ['trigonometry/circle', '150', 'cos ≈ -0,866'],
    ['modelling/derivative', '-1.5', 'Наклон = -3'],
    ['space-metrics/diagonal', '5', '7,071'],
  ] as const) {
    await page.goto('/lesson/course/' + name)
    await page.getByRole('slider').fill(value)
    await expect(page.locator('figure output')).toContainText(text)
  }
})
