// Genera los iconos de la app y el wordmark del PDF a partir del logo de
// bendita gula (aureola amarilla + "bendita" tinta + "gula." rojo).
//
//   node scripts/brand-icons.mjs
//
// Usa la Bricolage Grotesque ExtraBold estatica de scripts/fonts (licencia OFL,
// Google Fonts). Solo hay que correrlo de nuevo si cambia el logo.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'

const root = fileURLToPath(new URL('..', import.meta.url))
const FONT = `${root}scripts/fonts/BricolageGrotesque-ExtraBold.ttf`

const CREAM = '#FAF5EC'
const INK = '#1E1B19'
const RED = '#E2483A'
const HALO = '#FFC23D'

const fontOpts = { fontFiles: [FONT], loadSystemFonts: false, defaultFontFamily: 'Bricolage Grotesque' }

/** Icono cuadrado: "g." en rojo con la aureola encima, sobre crema. */
function iconSvg(scale = 1) {
  // Todo el dibujo vive en una caja de 512; `scale` lo encoge hacia el centro
  // (el icono maskable necesita aire alrededor para el recorte del sistema).
  const t = `translate(256 256) scale(${scale}) translate(-256 -256)`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${CREAM}"/>
  <g transform="${t}">
    <ellipse cx="244" cy="138" rx="140" ry="38" fill="none" stroke="${HALO}" stroke-width="26"/>
    <text x="262" y="394" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800"
      font-size="340" letter-spacing="-12" fill="${RED}">g.</text>
  </g>
</svg>`
}

/** Wordmark completo sobre transparente, para el encabezado del PDF. */
const wordmarkSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="700" height="360" viewBox="0 0 700 360">
  <ellipse cx="54" cy="28" rx="44" ry="11.5" fill="none" stroke="${HALO}" stroke-width="7.5"/>
  <text x="4" y="150" font-family="Bricolage Grotesque" font-weight="800" font-size="132" letter-spacing="-6" fill="${INK}">bendita</text>
  <text x="4" y="271" font-family="Bricolage Grotesque" font-weight="800" font-size="132" letter-spacing="-6" fill="${RED}">gula.</text>
</svg>`

function png(svg, width, crop = false) {
  const r = new Resvg(svg, { font: fontOpts, fitTo: { mode: 'width', value: width } })
  if (crop) {
    const box = r.getBBox()
    if (box) r.cropByBBox(box)
  }
  return r.render().asPng()
}

const out = (p, buf) => {
  writeFileSync(`${root}${p}`, buf)
  console.log('ok', p)
}

out('public/favicon.png', png(iconSvg(), 64))
out('public/apple-touch-icon.png', png(iconSvg(), 180))
out('public/pwa-192.png', png(iconSvg(), 192))
out('public/pwa-512.png', png(iconSvg(), 512))
out('public/pwa-maskable-512.png', png(iconSvg(0.72), 512))
out('src/assets/brand-wordmark.png', png(wordmarkSvg, 600, true))
