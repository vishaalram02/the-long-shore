// "node make.mjs" creates the self-contained film. Pass --site to
// also serve home-screen icons and a link preview from the site's root.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const read = (p, encoding = 'utf8') => readFileSync('storyboard/' + p, encoding)
const bundle = (paths) => paths.map((p) => read(p)).join('\n\n')
const puffin = bundle(['puffin/rand.js', 'puffin/palette.js','puffin/flight.js'])
  .replace(/^import .*$/gm, '')
  .replace(/^export /gm, '')
const art = ['ink', 'deep-time', 'water', 'land', 'people', 'cove', 'chronology', 'ocean', 'weather', 'geology','impact','lava-lake','flume','sheet-flow','basalt','splashes','waterline','rapids','shallows','surf','pool-light','oasis','laminae', 'origin','ice-mass','glacier','calving','pack','gorge','drift', 'reef', 'pelagic', 'flight','wetlands','woodland', 'copse','glade','windthrow','deadfall', 'forest','herd','gliders','bloom','fireball','shelter','tern','flock','whales','wake','spruce','steppe','woolly','camp','hearth','recovery','settlement', 'harbor', 'dugout','ships', 'towers', 'bridge', 'film','specimens'].map(
  (s) => 'art/' + s + '.js'
)
// Keep the globe's renderer self-contained. A worker can use the same
// code, fonts excluded, in a local file or when the page is served.
const model = bundle(['art/ink.js','art/cove.js','art/chronology.js','art/plates.js','art/atlas.js'])
  .replace('/*plate-data*/',()=>read('maps/plates.bin','base64'))
  .replaceAll("document.createElement('canvas')", 'createCanvas()')
const code = ['orbit.js','scenes.js', ...art, 'titles.js', 'score.js','precompute.js','stories.js','reading.js','bookends.js','player.js']
// All drawing and player files share a scope. A second function of the
// same name silently replaces the first in a function body. In a strict
// lexical block that is a syntax error. Check the actual combined source.
const runtime = bundle(code)
new Function("'use strict';\n{\n" + runtime + '\n}')
const script = `'use strict';
(()=>{
const birds=(()=>{
${puffin}
return {mulberry32,hash,noise,lerp,clamp,smooth,inks,themes,axes,add,combo,scale,dot,unit,cross,VIEW,between,wingShape,outline}
})();
function planetEngine(createCanvas) {
  const birds=(()=>{
    ${read('puffin/rand.js').replace(/^export /gm, '')}
    return {mulberry32,hash,noise,lerp,clamp,smooth}
  })()
  ${model}
  return {drawEarth,cartography,prepareEarth}
}
const {drawEarth,cartography}=planetEngine(()=>document.createElement('canvas'))
function globe(canvas,index,offset=0,tilt=0){
  drawEarth(canvas,center(index),offset,tilt)
}
${runtime}
})();`
new Function(script) // catch syntax errors before writing the standalone file
const css = bundle(['style.css','story.css','bookends.css']).replace(
  /url\(['"]?type\/(.+?\.woff2)['"]?\)/g,
  (_, f) => 'url(data:font/woff2;base64,' + read('type/' + f, 'base64') + ')'
)
const licenses = bundle(['type/GeistMono-LICENSE.txt', 'type/Newsreader-LICENSE.txt','maps/README.md'])
const site = process.argv[2] === '--site'
const output = site ? 'dist/index.html' : process.argv[2] || 'index.html'
const host = site && (process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL)
let origin = ''
if (host) {
  const url = new URL(/^https?:\/\//i.test(host) ? host : 'https://' + host)
  origin = url.origin + '/'
}
const webLinks = [
  '<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48 64x64">',
  '<link rel="icon" type="image/svg+xml" href="/favicon.svg" sizes="any">',
  '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
  '<link rel="manifest" href="/site.webmanifest">'
]
if (origin) {
  webLinks.push(
    '<link rel="canonical" href="' + origin + '">',
    '<meta property="og:url" content="' + origin + '">'
  )
}
// Keep the standalone file usable without a server or companion files.
const localIcon = '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,' +
  readFileSync('assets/favicon.svg','base64') + '">'
const layout = read('layout.html')
  .replace('<!--site-links-->', site ? webLinks.join('\n  ') : localIcon)
  .replaceAll('{assets}', site ? origin || '/' : 'assets/')
if (site) {
  mkdirSync('dist', { recursive: true })
  for (const name of ['favicon.ico','favicon.svg','apple-touch-icon.png','icon-192.png','icon-512.png','site.webmanifest','the-long-shore.jpg']) {
    copyFileSync('assets/' + name, 'dist/' + name)
  }
}
writeFileSync(
  output,
  layout
    .replace('/*styles*/', () => '<style>\n' + css + '\n</style>')
    .replace('<!--code-->', () => '<script>\n' + script + '\n</script>\n<!--\n' + licenses + '\n-->')
)
