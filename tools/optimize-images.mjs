// Shrinks big uploads (phone photos, WhatsApp images) before the site is built.
// Runs in GitHub Actions only — your original files in the repo are never changed.
import fs from 'fs'
import path from 'path'
import sharp from 'sharp'

const DIR = 'public/media/img'
const MAX = 2200 // longest side in pixels
let n = 0
for (const f of fs.readdirSync(DIR)) {
  if (!/\.(jpe?g|png|webp)$/i.test(f) || /-sm\.jpg$/i.test(f)) continue
  const file = path.join(DIR, f)
  const size = fs.statSync(file).size
  const meta = await sharp(file).metadata()
  if (size < 700_000 && Math.max(meta.width, meta.height) <= MAX) continue
  const img = sharp(file).rotate().resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true })
  const out = /\.png$/i.test(f) ? await img.png({ compressionLevel: 9 }).toBuffer()
    : /\.webp$/i.test(f) ? await img.webp({ quality: 82 }).toBuffer()
    : await img.jpeg({ quality: 82, progressive: true, mozjpeg: true }).toBuffer()
  if (out.length < size) { fs.writeFileSync(file, out); n++; console.log(`${f}: ${(size / 1e6).toFixed(1)}MB → ${(out.length / 1e6).toFixed(2)}MB`) }
}
console.log(`optimized ${n} image(s)`)
