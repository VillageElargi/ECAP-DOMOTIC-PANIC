#!/usr/bin/env node

// Transforme un GIF en planche d'images, pour le jouer en avant ou en arrière dans l'application.
// Usage : node scripts/gif-to-sprite.js assets/items/blinder_off.gif assets/items/blinder_sprite.png
const fs = require("fs");
const { GifReader } = require("omggif");
const { PNG } = require("pngjs");

const FRAME_SIZE = 512;

const [input, output] = process.argv.slice(2);

if (!input || !output) {
  console.error("Usage : node scripts/gif-to-sprite.js <entree.gif> <sortie.png>");
  process.exit(1);
}

const reader = new GifReader(fs.readFileSync(input));
const { width, height } = reader;
const frameCount = reader.numFrames();
const scale = Math.max(1, Math.floor(Math.max(width, height) / FRAME_SIZE));
const frameWidth = Math.floor(width / scale);
const frameHeight = Math.floor(height / scale);
const columns = Math.ceil(Math.sqrt(frameCount));
const rows = Math.ceil(frameCount / columns);

const sheet = new PNG({ width: columns * frameWidth, height: rows * frameHeight });
const canvas = Buffer.alloc(width * height * 4);

// Moyenne pondérée par l'alpha : un fond transparent n'assombrit pas les traits fins.
const copyFrame = (column, row) => {
  for (let y = 0; y < frameHeight; y++) {
    for (let x = 0; x < frameWidth; x++) {
      let red = 0;
      let green = 0;
      let blue = 0;
      let alpha = 0;

      for (let sy = y * scale; sy < (y + 1) * scale; sy++) {
        for (let sx = x * scale; sx < (x + 1) * scale; sx++) {
          const from = (sy * width + sx) * 4;
          const a = canvas[from + 3];

          red += canvas[from] * a;
          green += canvas[from + 1] * a;
          blue += canvas[from + 2] * a;
          alpha += a;
        }
      }

      const to = ((row * frameHeight + y) * sheet.width + column * frameWidth + x) * 4;

      if (alpha > 0) {
        sheet.data[to] = Math.round(red / alpha);
        sheet.data[to + 1] = Math.round(green / alpha);
        sheet.data[to + 2] = Math.round(blue / alpha);
        sheet.data[to + 3] = Math.round(alpha / (scale * scale));
      }
    }
  }
};

const durations = [];

for (let index = 0; index < frameCount; index++) {
  const info = reader.frameInfo(index);
  const previous = info.disposal === 3 ? Buffer.from(canvas) : null;

  reader.decodeAndBlitFrameRGBA(index, canvas);
  copyFrame(index % columns, Math.floor(index / columns));
  durations.push(info.delay * 10);

  if (info.disposal === 2) {
    for (let y = info.y; y < info.y + info.height; y++) {
      canvas.fill(0, (y * width + info.x) * 4, (y * width + info.x + info.width) * 4);
    }
  } else if (previous) {
    previous.copy(canvas);
  }
}

fs.writeFileSync(output, PNG.sync.write(sheet));

const frameMs = Math.round(durations.reduce((sum, ms) => sum + ms, 0) / frameCount);

console.log(`À reporter dans ITEMS_SPRITES : frames: ${frameCount}, columns: ${columns}, frameMs: ${frameMs}`);
