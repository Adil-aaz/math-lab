// Упаковываем готовую сборку в один документ, который можно открыть без сервера.
import { readFileSync, writeFileSync } from 'node:fs'
import { build } from 'vite'

// Сайт загружает 3D отдельно. Для одного HTML собираем тот же проект в памяти,
// чтобы динамические импорты не обращались к файлам рядом с документом.
const { output } = await build({
  build: {
    write: false,
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
const chunks = output.filter((file) => file.type === 'chunk')
if (chunks.length !== 1 || chunks[0].imports.length || chunks[0].dynamicImports.length)
  throw new Error('Переносимая версия должна содержать один автономный модуль.')

const files = new Map(
  output.map((file) => [file.fileName, file.type === 'chunk' ? file.code : file.source]),
)
files.set('favicon.svg', readFileSync('public/favicon.svg'))
const read = (path) => Buffer.from(files.get(path)).toString('utf8')
const uri = (path, mime) =>
  'data:' + mime + ';base64,' + Buffer.from(files.get(path)).toString('base64')
const notices = read('licenses.txt')
const html = read('index.html')
  .replace('<html lang="ru">', '<html lang="ru" data-portable>')
  .replace('/favicon.svg', () => uri('favicon.svg', 'image/svg+xml'))
  .replace(/<link rel="stylesheet"[^>]+href="\/(assets\/[^"]+\.css)"[^>]*>/, (_, path) => {
    const styles = read(path).replace(
      /url\(\/(assets\/[^)]+\.woff2?)\)/g,
      (_, font) => 'url(' + uri(font, font.endsWith('.woff2') ? 'font/woff2' : 'font/woff') + ')',
    )
    return '<style>' + styles + '</style>'
  })
  .replace(
    /<script type="module"[^>]+src="\/(assets\/[^"]+\.js)"><\/script>/,
    (_, path) =>
      '<script type="module">' + read(path).replace(/<\/script/gi, '<\\/script') + '</script>',
  )
  .replace(
    '</body>',
    () =>
      '<pre hidden>' + notices.replaceAll('&', '&amp;').replaceAll('<', '&lt;') + '</pre></body>',
  )
if (
  !html.includes('<style>') ||
  !html.includes('<script type="module">') ||
  /(?:src|href)="\/assets\/|url\(["']?\/assets\//.test(html)
) {
  throw new Error('Не все файлы удалось включить в переносимую версию.')
}
writeFileSync('dist/Math-Lab.html', html)
