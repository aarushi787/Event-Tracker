import sharp from "sharp"
import { mkdirSync } from "fs"

mkdirSync("public/icons", { recursive: true })

function logoSvg(size, padding) {
  const inner = size - padding * 2
  const r = inner / 2
  const cx = size / 2
  const cy = size / 2
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" fill="#fffdf9"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#c2410c"/>
      <text x="${cx}" y="${cy}" font-family="Georgia, serif" font-style="italic"
            font-size="${inner * 0.62}" fill="#fffdf9" text-anchor="middle"
            dominant-baseline="central">P</text>
    </svg>
  `
}

const targets = [
  { file: "icon-192.png", size: 192, padding: 0 },
  { file: "icon-512.png", size: 512, padding: 0 },
  { file: "maskable-512.png", size: 512, padding: 64 },
]

for (const { file, size, padding } of targets) {
  await sharp(Buffer.from(logoSvg(size, padding)))
    .png()
    .toFile(`public/icons/${file}`)
  console.log("wrote", file)
}
