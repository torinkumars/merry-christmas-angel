// Small copies of the couple cartoons for the finale parade (320px tall is plenty).
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

export const PARADE = [
  'her-angry', 'torin-innocent', 'her-crossed', 'torin-cheeky', 'her-happy', 'torin-shy',
  'us-together', 'us-wave', 'us-calls', 'her-halo', 'her-chaat', 'us-auto', 'us-booth',
  'her-moodswing', 'torin-sorry', 'us-stay', 'angel-her', 'her-gift', 'us-unbox',
  'couple-xmas', 'her-hug', 'torin-hug', 'couple-sticker',
];

mkdirSync('src/assets/parade', { recursive: true });
for (const name of PARADE) {
  await sharp(`src/assets/img/${name}.webp`)
    .resize({ height: 320, withoutEnlargement: true })
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(`src/assets/parade/${name}.webp`);
}
console.log(`parade: ${PARADE.length} cartoons`);
