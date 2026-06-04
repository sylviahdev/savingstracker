// Generates production PWA PNG icons with zero dependencies (Node built-in zlib).
// Draws a full-bleed gradient (maskable-safe) medallion with a rising "savings growth" line.
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'icons')
mkdirSync(outDir, { recursive: true })

// --- tiny math helpers -----------------------------------------------------
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
const lerp = (a, b, t) => a + (b - a) * t
const smooth = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}
const mix = (c1, c2, t) => [
  Math.round(lerp(c1[0], c2[0], t)),
  Math.round(lerp(c1[1], c2[1], t)),
  Math.round(lerp(c1[2], c2[2], t)),
]
// distance from point to segment ab
function distToSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax
  const dy = by - ay
  const len2 = dx * dx + dy * dy || 1
  let t = ((px - ax) * dx + (py - ay) * dy) / len2
  t = clamp01(t)
  const cx = ax + t * dx
  const cy = ay + t * dy
  return Math.hypot(px - cx, py - cy)
}

// brand palette
const TOP = [99, 102, 241] // indigo-500
const BOT = [139, 92, 246] // violet-500
const INK = [79, 70, 229] // indigo-600 (line on the coin)

function renderIcon(size) {
  const buf = Buffer.alloc(size * size * 4)
  const cx = size / 2
  const cy = size / 2
  const coinR = size * 0.3
  const stroke = Math.max(2, size * 0.05)

  // rising line chart points (normalised to the coin's inner box)
  const pts = [
    [-0.62, 0.34],
    [-0.22, -0.02],
    [0.08, 0.16],
    [0.55, -0.45],
  ].map(([nx, ny]) => [cx + nx * coinR, cy + ny * coinR])

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // full-bleed diagonal gradient background (maskable-safe, no transparency)
      const g = clamp01((x + y) / (2 * size))
      let [r, gg, b] = mix(TOP, BOT, g)
      let a = 255

      // white medallion
      const dCoin = Math.hypot(x - cx, y - cy)
      const coinCov = smooth(coinR + 1, coinR - 1, dCoin)
      if (coinCov > 0) {
        r = Math.round(lerp(r, 255, coinCov))
        gg = Math.round(lerp(gg, 255, coinCov))
        b = Math.round(lerp(b, 255, coinCov))
      }

      // rising line (drawn on the medallion)
      let lineCov = 0
      for (let i = 0; i < pts.length - 1; i++) {
        const d = distToSeg(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])
        lineCov = Math.max(lineCov, smooth(stroke, stroke - 2, d))
      }
      // arrow head at the last point
      const head = pts[pts.length - 1]
      const hx = head[0]
      const hy = head[1]
      const ah = size * 0.11
      const headSegs = [
        [hx, hy, hx - ah, hy],
        [hx, hy, hx, hy + ah],
      ]
      for (const [ax, ay, bx, by] of headSegs) {
        const d = distToSeg(x, y, ax, ay, bx, by)
        lineCov = Math.max(lineCov, smooth(stroke, stroke - 2, d))
      }
      if (lineCov > 0) {
        r = Math.round(lerp(r, INK[0], lineCov))
        gg = Math.round(lerp(gg, INK[1], lineCov))
        b = Math.round(lerp(b, INK[2], lineCov))
      }

      const o = (y * size + x) * 4
      buf[o] = r
      buf[o + 1] = gg
      buf[o + 2] = b
      buf[o + 3] = a
    }
  }
  return buf
}

// --- minimal PNG encoder ---------------------------------------------------
function crc32(buf) {
  let c = ~0
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1
  }
  return ~c >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const body = Buffer.concat([typeBuf, data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body), 0)
  return Buffer.concat([len, body, crc])
}
function encodePNG(rgba, size) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // colour type RGBA
  // 10,11,12 = compression/filter/interlace = 0
  // add filter byte (0) per scanline
  const stride = size * 4
  const raw = Buffer.alloc((stride + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride)
  }
  const idat = deflateSync(raw, { level: 9 })
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

for (const size of [192, 512]) {
  const png = encodePNG(renderIcon(size), size)
  writeFileSync(join(outDir, `icon-${size}.png`), png)
  console.log(`wrote icons/icon-${size}.png (${png.length} bytes)`)
}
// Apple touch icon (180) reuses the 192 render
writeFileSync(join(outDir, 'apple-touch-icon.png'), encodePNG(renderIcon(180), 180))
console.log('wrote icons/apple-touch-icon.png')
