import { readFileSync, writeFileSync } from 'node:fs'
let html = readFileSync('index.html', 'utf8')
for (const name of ['dashboard', 'home', 'mods', 'new', 'players']) {
  html = html.split(`assets/${name}.png`).join(`assets/${name}.webp`)
}
html = html.split('width="1184" height="761"').join('width="592" height="381"')
writeFileSync('index.html', html)
