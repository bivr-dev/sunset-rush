import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
async function bundle() {
  const [js, html, style, license] = await Promise.all([
    build({ entryPoints: ['src/main.js'], write: false, bundle: true, minify: true,
      legalComments: 'none', target: 'es2020', format: 'iife', loader: {'.svg':'text', '.png':'dataurl'} }),
    readFile('src/index.html','utf8'), readFile('src/style.css','utf8'), readFile('node_modules/three/LICENSE','utf8')
  ])
  const page = html.replace('/* styles */', () => style)
    .replace('/* bundle */', () => js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
    .replace('<!-- credits -->', () => '<!-- Three.js\n' + license + '\n-->')
  return page
}
if (process.argv.includes('--serve')) {
  const port = Number(process.env.PORT ?? 4175)
  createServer(async (req, res) => {
    if (req.url.split('?')[0] !== '/') return res.writeHead(404).end()
    try {
      const page = await bundle()
      res.writeHead(200, { 'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store' })
      res.end(page)
    } catch (error) {
      res.writeHead(500).end(String(error))
    }
  }).listen(port, '127.0.0.1', function(){ console.log('http://127.0.0.1:' + this.address().port) })
} else {
  const page = await bundle()
  await writeFile('index.html', page)
  console.log('Sunset Rush offline · ' + Math.round(Buffer.byteLength(page) / 1024) + ' KiB')
}
