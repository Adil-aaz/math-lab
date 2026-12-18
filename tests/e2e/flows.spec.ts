import { test, expect } from '@playwright/test'

test('архив открывает последний лист, планы по прежним адресам доступны отдельно', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Ещё', exact: true }).click()
  await page.getByRole('link', { name: 'Архив', exact: true }).click()
  await page.getByRole('link', { name: 'Открыть первый лист' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Разряды числа')
  await expect(page.locator('[data-place] svg')).toHaveCount(4)
  await expect(page.locator('[data-place] strong')).toHaveText(['1', '2', '4', '5'])
  await expect(page.getByLabel('Разложение по разрядам')).toHaveText('1 245=1 000+200+40+5')
  await page.getByLabel('Моя заметка').pressSequentially('123')
  await expect(page.getByText('Сохранено в браузере')).toBeVisible()
  await page.getByText('Следующий лист').click()
  await expect(page.getByLabel('Моя заметка')).toHaveValue('')
  await page.getByRole('link', { name: 'Архив планов' }).click()
  await expect(page).toHaveURL(/learn\/counting$/)
  await page.getByRole('link', { name: /Прямоугольные массивы/ }).click()
  await expect(page.getByText('План урока 4 из 10')).toBeVisible()
  await page.getByLabel('Моя заметка').fill('4 × 3')
  await expect(page.getByText('Сохранено в браузере')).toBeVisible()
  await page.getByRole('link', { name: 'Следующий план' }).click()
  await expect(page.getByLabel('Моя заметка')).toHaveValue('')
  await page.getByRole('link', { name: 'Назад' }).click()
  await expect(page.getByLabel('Моя заметка')).toHaveValue('4 × 3')
  await page.getByRole('link', { name: 'Ещё', exact: true }).click()
  await page.getByRole('link', { name: 'Архив', exact: true }).click()
  await page.getByRole('link', { name: 'История и заметки' }).click()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await page.getByRole('button', { name: /Заметки/ }).click()
  await expect(page.getByRole('listitem')).toHaveCount(2)
  await expect(page.getByText('4 × 3', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Ещё', exact: true }).click()
  await page.getByRole('link', { name: 'Архив', exact: true }).click()
  await page.getByRole('link', { name: 'Продолжить', exact: true }).click()
  await expect(page).toHaveURL(/lab\/factors$/)
  await page.getByRole('link', { name: 'Назад' }).click()
  await expect(page.getByLabel('Моя заметка')).toHaveValue('123')
})

test('скрытие и возврат панелей, печать без личных записей', async ({ page }) => {
  await page.goto('/lab/places')
  const notes = page.getByLabel('Моя заметка')
  await expect(notes).toBeVisible()
  await page.getByRole('button', { name: 'Скрыть пояснение и заметки' }).click()
  await expect(notes).toBeHidden()
  await page.getByRole('button', { name: 'Показать пояснение и заметки' }).click()
  await expect(notes).toBeVisible()
  await page.getByRole('button', { name: 'Развернуть лист' }).click()
  await expect(page.getByRole('link', { name: 'Архив планов' })).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(notes).toBeVisible()
  await page.evaluate(() => {
    window.print = () => (document.body.dataset.print = 'called')
  })
  await page.getByRole('button', { name: 'Печать листа' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-print', 'called')
  await page.emulateMedia({ media: 'print' })
  await expect(notes).toBeHidden()
  await expect(page.getByRole('navigation', { name: 'Разделы' })).toBeHidden()
  await expect(page.getByLabel('Разложение по разрядам')).toBeVisible()
})

test('на узком экране можно вернуть панели после разворачивания листа', async ({ page }) => {
  await page.goto('/lab/places')
  await page.getByRole('button', { name: 'Развернуть лист' }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Вернуть панели' }).click()
  await expect(page.getByLabel('Моя заметка')).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Справочные листы' })).toBeVisible()
})

test('разряды читаются в порядке записи числа, у каждой цифры есть две подписи и схема', async ({
  page,
}) => {
  await page.goto('/lab/places')
  const columns = page
    .getByRole('figure', { name: 'Разряды числа 1245 слева направо' })
    .locator('[data-place]')
  await expect(columns.locator('strong')).toHaveText(['1', '2', '4', '5'])
  await expect(columns.locator('span')).toHaveText(['Тысячи', 'Сотни', 'Десятки', 'Единицы'])
  await expect(columns.locator('[lang=kk]')).toHaveText([
    'Мыңдықтар',
    'Жүздіктер',
    'Ондықтар',
    'Бірліктер',
  ])
  await expect(columns.getByRole('img')).toHaveCount(4)
  await expect(page.getByLabel('Разложение по разрядам')).toHaveText('1 245=1 000+200+40+5')
})

test('поиск на обоих языках с клавиатуры', async ({ page }) => {
  await page.goto('/modules')
  await expect(page.getByRole('main')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'История и заметки' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Открыть первый лист' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Моя заметка')).toBeVisible()
  await page.getByRole('link', { name: 'Ещё', exact: true }).click()
  const link = page.getByRole('link', { name: 'Справочник' })
  await link.focus()
  await page.keyboard.press('Enter')
  const input = page.getByRole('searchbox')
  await expect(input).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(input).toBeFocused()
  await input.fill(' КӨБЕЙТІНДІ ')
  await expect(page.getByRole('cell', { name: 'Произведение' })).toBeVisible()
  await input.fill('площадь')
  await expect(page.getByRole('cell', { name: 'Аудан' })).toBeVisible()
  await input.fill('???')
  await expect(page.getByRole('status')).toContainText('Ничего не найдено')
})

test('переносимый HTML загружается без других файлов и сохраняет заметки', async ({ page }) => {
  const requests: string[] = []
  await page.route('**/*', (route) => {
    if (route.request().url().endsWith('/Math-Lab.html')) return route.continue()
    requests.push(route.request().url())
    return route.abort()
  })
  await page.goto('/Math-Lab.html')
  await expect(page.locator('main h1')).toHaveText('Подготовка к ЕНТ')
  await page.getByRole('link', { name: 'Ещё', exact: true }).click()
  await page.getByRole('link', { name: 'Архив', exact: true }).click()
  await page.getByRole('link', { name: 'Открыть первый лист' }).click()
  await expect(page).toHaveURL(/Math-Lab.html#\/lab\/places$/)
  await page.getByLabel('Моя заметка').fill('Проверка копии')
  await expect(page.getByText('Сохранено в браузере')).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('Моя заметка')).toHaveValue('Проверка копии')
  await page.getByRole('link', { name: 'Ещё', exact: true }).click()
  await page.getByRole('link', { name: 'Архив', exact: true }).click()
  await expect(page.getByText('Продолжить')).toBeVisible()
  expect(requests).toEqual([])
})

for (const [width, height] of [
  [320, 720],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
] as const) {
  test('основные страницы и крупный шрифт ' + width + '×' + height, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/lab/places')
    await expect(page.getByLabel('Моя заметка')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    if (width >= 1366) {
      await expect(page.getByText('Следующий лист')).toBeInViewport({ ratio: 1 })
      await expect(page.getByLabel('Моя заметка')).toBeInViewport({ ratio: 1 })
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height)
    }
    await page.getByRole('link', { name: 'Ещё', exact: true }).click()
    await page.getByRole('link', { name: 'Настройки' }).click()
    await page.getByRole('button', { name: 'Очень крупный' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-size', 'extra')
    for (const path of [
      '/',
      '/lesson/course/single-inequalities',
      '/lesson/course/combined-inequalities/lines',
      '/lesson/course/modelling/model/control-C',
      '/lesson/course/plane-metrics/move2/train-C',
      '/exam',
      '/diagnostics',
      '/diagnostics/diag-space-metrics-0-0',
      '/diagnostics/topic/algebraic',
      '/diagnostics/route',
      '/practice',
      '/lesson/quadratics/quad-coeff',
      '/lesson/quadratics/graph',
      '/lesson/quadratics/quad-check-count',
      '/lesson/quadratics/quad-parameter',
      '/practice/row-four',
      '/practice/interval',
      '/practice/powers-match',
      '/practice/journal',
      '/archive',
      '/program/2026',
      '/program/2026/section/analysis',
      '/program/2026/topic/algebraic',
      '/program/2026/topic/function-systems',
      '/lab/factors',
      '/lab/rules',
      '/modules',
      '/progress',
      '/reference',
      '/settings',
      '/learn/assessment',
    ]) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('data-size', 'extra')
      const overflow = await page.evaluate(async () => {
        await document.fonts.ready
        return document.documentElement.scrollWidth - window.innerWidth
      })
      expect.soft(overflow, path).toBe(0)
    }
    await expect(page.getByText('План урока 10 из 10')).toBeVisible()
  })
}
