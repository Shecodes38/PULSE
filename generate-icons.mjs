
import sharp from 'sharp'

const source = 'public/pulse-hero.png'

const icons = [
  { name: 'pwa-192x192.png', size: 192 },
  { name: 'pwa-512x512.png', size: 512 },
  { name: 'apple-touch-icon.png', size: 180 }
]

for (const icon of icons) {
  await sharp(source)
    .rotate()
    .resize(icon.size, icon.size, {
      fit: 'contain',
      background: '#06152e'
    })
    .png()
    .toFile(`public/${icon.name}`)

  console.log(`Created ${icon.name}`)
}

console.log('Original PULSE artwork preserved in all icons!')
