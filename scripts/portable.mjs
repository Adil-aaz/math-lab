// Упаковываем готовую сборку в один документ, который можно открыть без сервера.
import { readFileSync, writeFileSync } from 'node:fs'
const read = (path) => readFileSync('dist/' + path, 'utf8')
const uri = (path, mime) =>
  'data:' + mime + ';base64,' + readFileSync('dist/' + path).toString('base64')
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
  html.includes('url(/assets/')
) {
  throw new Error('Не все файлы удалось включить в переносимую версию.')
}
writeFileSync('dist/Math-Lab.html', html)
