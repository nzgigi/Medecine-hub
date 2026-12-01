// Génère les icônes de l'application installable à partir du logo.
// À relancer si le logo change : node scripts/generate-pwa-icons.mjs
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const SOURCE = "public/brand/favicon-icon.png";
const OUT = "public/icons";
// Fond clair : les parties sombres du logo disparaîtraient sur un fond noir (iOS remplit
// la transparence en noir, certains lanceurs Android aussi).
const BACKGROUND = "#faf9f7";

// part = proportion du carré occupée par le logo. Une icône « maskable » est rognée en
// cercle ou en carré arrondi selon l'appareil : le logo doit rester dans la zone sûre.
const ICONS = [
  { file: "icon-192.png", size: 192, part: 0.84 },
  { file: "icon-512.png", size: 512, part: 0.84 },
  { file: "maskable-512.png", size: 512, part: 0.6 },
  { file: "apple-touch-icon.png", size: 180, part: 0.84 },
];

mkdirSync(OUT, { recursive: true });

for (const { file, size, part } of ICONS) {
  const logoSize = Math.round(size * part);
  const logo = await sharp(SOURCE).resize(logoSize, logoSize, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();

  await sharp({ create: { width: size, height: size, channels: 3, background: BACKGROUND } })
    .composite([{ input: logo, gravity: "centre" }])
    .png({ compressionLevel: 9 })
    .toFile(`${OUT}/${file}`);

  console.log(`${OUT}/${file} (${size}x${size})`);
}
