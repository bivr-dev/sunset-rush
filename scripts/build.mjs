import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
async function bundle() {
  const [js, html, style, license, typeface, ofl, corner, mit, terms] = await Promise.all([
    build({ entryPoints: ['src/main.js'], write: false, bundle: true, minify: true,
      legalComments: 'none', target: 'es2020', format: 'iife', loader: {'.svg':'text', '.png':'dataurl', '.jpg':'dataurl', '.jpeg':'dataurl', '.webp':'dataurl',
        '.bin':'binary', '.glb':'binary', '.hdr':'binary', '.glsl':'text'} }),
    readFile('src/index.html','utf8'), readFile('src/style.css','utf8'), readFile('node_modules/three/LICENSE','utf8'),
    readFile('src/modern/dash/Oxanium.ttf'), readFile('src/modern/dash/OFL.txt','utf8'), readFile('src/corner.css','utf8'),
    readFile('LICENSE','utf8'), readFile('ASSETS.md','utf8')
  ])
  const type = '@font-face{font-family:Oxanium;font-display:swap;font-style:normal;font-weight:200 800;src:url(data:font/ttf;base64,'+typeface.toString('base64')+') format("truetype")}'
  const page = html.replace('/* styles */', () => type+'\n'+style+'\n'+corner)
    .replace('/* bundle */', () => js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
    .replace('<!-- credits -->', () => '<!-- Sunset Rush · Code\n' + mit + '\n' + terms + '\nThree.js\n' + license + '\nOxanium\n'+ ofl + '\n-->')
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
