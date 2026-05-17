/**
 * Generates simple 512x512 PNG placeholders under assets/.
 * Replace with your own art before uploading to Pinata.
 */
const fs = require("fs");
const path = require("path");
const { PNG } = require("pngjs");

const WIDTH = 512;
const HEIGHT = 512;

const PALETTE = [
  { name: "visit-card", dir: "assets", rgb: [41, 98, 255] },
  { name: "01", dir: "assets/characters", rgb: [220, 53, 69] },
  { name: "02", dir: "assets/characters", rgb: [255, 193, 7] },
  { name: "03", dir: "assets/characters", rgb: [40, 167, 69] },
  { name: "04", dir: "assets/characters", rgb: [23, 162, 184] },
  { name: "05", dir: "assets/characters", rgb: [111, 66, 193] },
  { name: "06", dir: "assets/characters", rgb: [253, 126, 20] },
  { name: "07", dir: "assets/characters", rgb: [102, 16, 242] },
  { name: "08", dir: "assets/characters", rgb: [32, 201, 151] },
  { name: "09", dir: "assets/characters", rgb: [214, 51, 132] },
  { name: "10", dir: "assets/characters", rgb: [52, 58, 64] },
];

function writeSolidPng(filePath, rgb) {
  const png = new PNG({ width: WIDTH, height: HEIGHT });
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const idx = (WIDTH * y + x) << 2;
      png.data[idx] = rgb[0];
      png.data[idx + 1] = rgb[1];
      png.data[idx + 2] = rgb[2];
      png.data[idx + 3] = 255;
    }
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, PNG.sync.write(png));
}

function main() {
  for (const entry of PALETTE) {
    const filename = entry.name === "visit-card" ? "visit-card.png" : `${entry.name}.png`;
    const out = path.join(__dirname, "..", entry.dir, filename);
    writeSolidPng(out, entry.rgb);
    console.log("Wrote", out);
  }
}

main();
