import { expect, test, type Page } from '@playwright/test'

const field = (page: Page) => page.getByLabel('Моя заметка', { exact: true })
test('две вкладки обновляют заметку и дают разрешить конфликт без потери текста', async ({
  page,
}) => {
  await page.goto('/lesson/quadratics/quad-check-count')
  await field(page).fill('Дроби.')
  await expect(page.getByText('Сохранено в браузере')).toBeVisible()
  const opened = page.waitForEvent('popup')
  await page.evaluate(() => {
    window.open(location.href)
  })
  const other = await opened
  await expect(field(other)).toHaveValue('Дроби.')
  await field(page).fill('Дроби. Исключить нули знаменателя.')
  await expect(field(other)).toHaveValue('Дроби. Исключить нули знаменателя.')
  await field(other).press('End')
  await field(other).pressSequentially(' ABC')
  await expect(field(page)).toHaveValue('Дроби. Исключить нули знаменателя. ABC')

  // Оба события ввода происходят в одном такте до обновления снимка из IndexedDB.
  await other.evaluate(() => {
    for (const [tab, word] of [
      [window, 'Сумма'],
      [window.opener as Window, 'Разность'],
    ] as const) {
      const input = tab.document.querySelector('textarea')!
      const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value')!.set!
      setter.call(input, word)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
  })
  const conflict = (tab: Page) => tab.getByText('Есть две версии заметки')
  await expect
    .poll(async () => (await conflict(page).count()) + (await conflict(other).count()))
    .toBe(1)
  const [editor, reader] = (await conflict(page).count()) ? [page, other] : [other, page]
  const draft = await field(editor).inputValue()
  const saved = await field(reader).inputValue()
  expect([draft, saved].sort()).toEqual(['Разность', 'Сумма'])
  await editor.reload()
  await expect(field(editor)).toHaveValue(draft)
  await expect(editor.getByRole('alert')).toContainText(saved)
  await field(editor).fill('Сумма и разность')
  await editor.getByText('Сохранить текст из поля').click()
  await expect(field(reader)).toHaveValue('Сумма и разность')
  await editor.reload()
  await expect(conflict(editor)).toHaveCount(0)
  await expect(field(editor)).toHaveValue('Сумма и разность')
})

test('число корней в разборе и журнале, возврат к работе без диагностики', async ({ page }) => {
  await page.goto('/lesson/quadratics/quad-check-count')
  for (const [i, value] of ['1', '0', '2'].entries())
    await page.locator('article select').nth(i).selectOption(value)
  await page.getByText('Проверить', { exact: true }).click()
  await expect(page.locator('article')).toContainText('x² − 4 = 0 → 2 · верная пара')
  await page.getByText('Журнал', { exact: true }).click()
  await page.locator('details summary').first().click()
  await expect(page.locator('details')).not.toContainText('= 0 =')
  await page.goto('/diagnostics/route')
  await page.getByText('К занятию', { exact: true }).click()
  await expect(page).toHaveURL(/quad-check-roots$/)
})

test('десятичная запятая при выборе и в разборе', async ({ page }) => {
  await page.goto('/lesson/course/irrational/trig-eq/train-C')
  await page.getByRole('radio', { name: /17,5/ }).click()
  await page.getByText('Проверить', { exact: true }).click()
  await expect(page.locator('article')).toContainText('Ваш ответ — 17,5')
  await expect(page.locator('article')).toContainText('Верно')
})
