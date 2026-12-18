import { chromium, expect, test } from '@playwright/test'

const portable = '/Math-Lab.html#'

for (const [width, height] of [
  [1366, 768],
  [1920, 1080],
  [390, 844],
  [320, 720],
] as const) {
  test('Подписи рисунков и управление графиками при крупном шрифте ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto(portable + '/settings')
    await page.getByText('Очень крупный').click()
    await expect(page.locator('html')).toHaveAttribute('data-size', 'extra')
    for (const path of [
      'course/trigonometry/circle',
      'course/space-metrics/diagonal',
      'course/combined-inequalities/lines',
      'quadratics/graph',
    ]) {
      await page.goto(portable + '/lesson/' + path)
      const figure = page.locator('main svg[role=img]')
      await expect(figure).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const slider = page.getByRole('slider').first()
      await slider.press('End')
      await expect(slider).toHaveValue((await slider.getAttribute('max'))!)
      const clipped = await figure.locator('text').evaluateAll((labels) =>
        labels
          .filter((label) => {
            const bounds = label.closest('svg')!.getBoundingClientRect()
            const rect = label.getBoundingClientRect()
            return (
              rect.left < bounds.left - 1 ||
              rect.right > bounds.right + 1 ||
              rect.top < bounds.top - 1 ||
              rect.bottom > bounds.bottom + 1
            )
          })
          .map((label) => label.textContent),
      )
      expect(clipped, path).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
    await page.getByRole('button', { name: 'c = 4', exact: true }).click()
    await expect(page.getByText('D = 0', { exact: true })).toBeVisible()
    await page.getByRole('link', { name: 'Ещё', exact: true }).click()
    await page.getByRole('link', { name: 'Пробный тест', exact: true }).click()
    await expect(page.getByText('Начать тест')).toBeVisible()
  })
}

test('Переносимый HTML · перезапуск и перенос незаконченного теста в пустой профиль', async ({
  baseURL,
}, info) => {
  const open = (profile: string) =>
    chromium.launchPersistentContext(info.outputPath(profile), {
      ...info.project.use.launchOptions,
      baseURL,
    })
  const first = await open('student')
  try {
    const page = await first.newPage()
    await page.goto(portable + '/exam')
    await page.getByText('Начать тест').click()
    await page.getByRole('radio').first().click()
    await page.getByText('Отметить', { exact: true }).click()
    await page.getByRole('button', { name: /^Задание 36 ·/ }).click()
    await page.locator('article select').first().selectOption('1')
    await expect(page.getByText('Сохранено в браузере')).toBeVisible()
  } finally {
    await first.close()
  }
  const restarted = await open('student')
  const fresh = await open('fresh')
  try {
    for (const context of [restarted, fresh]) {
      const page = await context.newPage()
      await page.goto(portable + '/settings')
      if (context === restarted) {
        const file = page.waitForEvent('download')
        await page.getByText('Скачать копию', { exact: true }).click()
        await (await file).saveAs(info.outputPath('copy.json'))
      } else {
        await page.locator('input[type=file]').setInputFiles(info.outputPath('copy.json'))
        await page.getByText('Заменить данные', { exact: true }).click()
        await expect(page.getByText('Данные восстановлены из копии.')).toBeVisible()
        await page.reload()
      }
      await page.goto(portable + '/exam')
      await page.getByText('Продолжить тест').click()
      await expect(page.locator('article select').first()).toHaveValue('1')
      await expect(page.locator('article select').last()).toHaveValue('-1')
      await page.getByRole('button', { name: /^Задание 1 ·/ }).click()
      await expect(page.getByRole('radio').first()).toBeChecked()
      await expect(page.getByText('Снять отметку')).toBeVisible()
    }
  } finally {
    await fresh.close()
    await restarted.close()
  }
})
