import sharp from "sharp";

function svg(size) {
  const cell = size / 8;
  let weave = "";
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 0) {
        weave += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" fill="#a8a29e" opacity="0.25"/>`;
      }
    }
  }
  const m = size / 2;
  const d = size * 0.22;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" fill="#292524"/>
    ${weave}
    <polygon points="${m},${m - d} ${m + d},${m} ${m},${m + d} ${m - d},${m}" fill="#d4a017"/>
  </svg>`;
}

for (const size of [192, 512]) {
  await sharp(Buffer.from(svg(size))).png().toFile(`public/icon-${size}.png`);
  console.log(`wrote public/icon-${size}.png`);
}