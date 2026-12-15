import { test, expect } from '@playwright/test'
import {
  currentEdition as edition,
  numberLabel,
  sectionPath,
  topicPath,
} from '../../src/curriculum/ent'

test('10 разделов, 18 тем и возврат к разделу без записей в истории', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto('/')
  await expect(page.locator('main h1')).toHaveText('Подготовка к ЕНТ')
  await expect(page.getByText(/Рабочая основа по спецификации НЦТ с 2026/)).toBeVisible()
  await expect(page.getByText(/2027 год требует отдельного подтверждения/)).toBeVisible()
  const rail = page.getByRole('navigation', { name: 'Разделы программы' }).getByRole('link')
  await expect(rail).toHaveCount(10)
  for (const section of edition.sections) {
    const link = rail.nth(section.number - 1)
    await link.click()
    await expect(page).toHaveURL(sectionPath(edition, section))
    await expect(link).toHaveAttribute('aria-current', 'location')
    await expect(page.getByRole('img', { name: section.figure })).toBeVisible()
    const rows = page.locator('article ol a')
    await expect(rows).toHaveCount(section.topics.length)
    for (const [i, topic] of section.topics.entries()) {
      await rows.nth(i).click()
      await expect(page).toHaveURL(topicPath(edition, topic))
      await expect(page.locator('h1')).toHaveText(topic.title)
      await expect(page.locator('article')).toContainText(topic.scope.replace(/\.$/, ''))
      await expect(page.getByRole('figure')).toContainText(topic.formula)
      await expect(page.locator('aside dt a')).toHaveCount(topic.terms.length)
      await page
        .getByRole('link', { name: 'Раздел ' + numberLabel(section.number), exact: true })
        .click()
      await expect(page).toHaveURL(sectionPath(edition, section))
    }
  }
  await page.getByRole('link', { name: 'Следующий раздел' }).click()
  await expect(page).toHaveURL('/program/2026/section/numbers')
  await page.getByRole('link', { name: 'Предыдущий раздел' }).click()
  await expect(page).toHaveURL('/program/2026/section/space')
  await page.getByRole('link', { name: 'История и заметки' }).click()
  await expect(page.getByText(/Вы пока не открывали/)).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
})

test('карта, поиск по номеру, казахские термины, словарь и возврат к запросу', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Программа и темы' }).click()
  await expect(page).toHaveURL('/program/2026')
  const rows = page.locator('main ol a')
  await expect(rows).toHaveCount(18)
  const search = page.getByRole('searchbox')
  await search.fill('05')
  await expect(rows).toHaveCount(1)
  await rows.first().click()
  await expect(page.locator('h1')).toContainText('квадратные')
  await page.getByRole('link', { name: 'К результатам поиска' }).click()
  await expect(search).toHaveValue('05')
  await search.fill(' ТЕҢСІЗДІК ')
  await expect(rows).toHaveCount(2)
  await search.fill('вымышленная тема')
  await expect(page.getByRole('status')).toContainText('Темы не найдены')
  await page.getByRole('button', { name: 'Очистить поиск' }).click()
  await expect(rows).toHaveCount(18)
  await rows.last().click()
  await page.getByRole('link', { name: 'Вектор', exact: true }).click()
  await expect(page.getByRole('cell', { name: 'Вектор', exact: true })).toHaveCount(2)
  await page.getByRole('link', { name: 'Искать в программе' }).click()
  await expect(rows).toHaveCount(2)
  await page.reload()
  await expect(search).toHaveValue('Вектор')
})

test('на телефоне виден поиск, можно выбрать раздел и перейти через границу тем', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('link', { name: 'Темы', exact: true }).click()
  await expect(page.getByRole('searchbox')).toBeInViewport({ ratio: 1 })
  await page.getByRole('combobox').selectOption('/program/2026/section/plane')
  await page.locator('article ol a').last().click()
  await page.getByRole('link', { name: 'Тема 16' }).click()
  await expect(page.locator('h1')).toHaveText('Геометрические фигуры в пространстве')
  await page.getByRole('link', { name: 'Тема 15' }).click()
  await expect(page.getByRole('combobox')).toHaveValue('/program/2026/section/plane')
  await page.getByRole('link', { name: 'Архив', exact: true }).click()
  await expect(page.locator('h1')).toHaveText('Архив умножения')
})

test('неизвестная версия или адрес не подменяются первой темой', async ({ page }) => {
  for (const path of [
    '/program/2027',
    '/program/2027/topic/powers',
    '/program/2026/section/x',
    '/program/2026/topic/x',
  ]) {
    await page.goto(path)
    await expect(page.locator('h1')).toHaveText('Материал не найден')
    await page.getByRole('link', { name: 'Карта программы' }).click()
    await expect(page).toHaveURL('/program/2026')
  }
})
