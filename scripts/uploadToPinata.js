/**
 * Uploads assets/ and metadata/ to Pinata IPFS (SDK v3).
 * Requires PINATA_JWT in .env
 */
require("dotenv").config();
const fs = require("fs");
const path = require("path");

function walkFiles(dir, baseDir = dir) {
  const entries = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) {
      entries.push(...walkFiles(full, baseDir));
    } else {
      entries.push({
        full,
        relative: path.relative(baseDir, full).split(path.sep).join("/"),
      });
    }
  }
  return entries;
}

function toWebFile(filePath, relativePath) {
  const buffer = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const type =
    ext === ".png" ? "image/png" : ext === ".json" ? "application/json" : "application/octet-stream";
  return new File([buffer], relativePath, { type });
}

function updateEnv(updates) {
  const envPath = path.join(__dirname, "../.env");
  let content = fs.readFileSync(envPath, "utf8");
  for (const [key, value] of Object.entries(updates)) {
    const line = `${key}=${value}`;
    const regex = new RegExp(`^${key}=.*$`, "m");
    content = regex.test(content) ? content.replace(regex, line) : `${content.trimEnd()}\n${line}\n`;
  }
  fs.writeFileSync(envPath, content);
}

function patchMetadataImageFields(imageCid) {
  const base = `ipfs://${imageCid}/`;

  const visitPath = path.join(__dirname, "../metadata/visit-card/1.json");
  const visit = JSON.parse(fs.readFileSync(visitPath, "utf8"));
  visit.image = `${base}visit-card.png`;
  fs.writeFileSync(visitPath, JSON.stringify(visit, null, 2) + "\n");

  for (let i = 1; i <= 10; i++) {
    const p = path.join(__dirname, `../metadata/game-characters/${i}.json`);
    const meta = JSON.parse(fs.readFileSync(p, "utf8"));
    const fileNum = String(i).padStart(2, "0");
    meta.image = `${base}characters/${fileNum}.png`;
    fs.writeFileSync(p, JSON.stringify(meta, null, 2) + "\n");
  }
}

async function uploadFolder(pinata, dirPath, name) {
  const files = walkFiles(dirPath).map((f) => toWebFile(f.full, f.relative));
  const result = await pinata.upload.public.fileArray(files, { metadata: { name } });
  return result.cid;
}

async function main() {
  if (!process.env.PINATA_JWT) {
    throw new Error("PINATA_JWT is missing from .env");
  }

  const root = path.join(__dirname, "..");
  const assetsDir = path.join(root, "assets");

  if (!fs.existsSync(path.join(assetsDir, "visit-card.png"))) {
    console.log("Run npm run generate:assets first.");
    process.exit(1);
  }

  const { PinataSDK } = await import("pinata");
  const pinata = new PinataSDK({ pinataJwt: process.env.PINATA_JWT });

  console.log("Uploading assets/ to Pinata...");
  const imageCid = await uploadFolder(pinata, assetsDir, "nft-assignment-images");
  console.log("Images CID:", imageCid);

  patchMetadataImageFields(imageCid);

  console.log("Uploading visit-card metadata...");
  const visitCid = await uploadFolder(
    pinata,
    path.join(root, "metadata/visit-card"),
    "visit-card-metadata"
  );

  console.log("Uploading game-character metadata...");
  const gameCid = await uploadFolder(
    pinata,
    path.join(root, "metadata/game-characters"),
    "game-characters-metadata"
  );

  const envUpdates = {
    IMAGE_BASE_URI: `ipfs://${imageCid}/`,
    VISIT_CARD_URI: `ipfs://${visitCid}/1.json`,
    GAME_CHARACTERS_BASE_URI: `ipfs://${gameCid}/`,
  };

  updateEnv(envUpdates);

  console.log("\nUpdated .env:");
  for (const [k, v] of Object.entries(envUpdates)) {
    console.log(`${k}=${v}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
