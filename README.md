# NFT Assignment — Soulbound Visit Card (ERC-721) & Game Characters (ERC-1155)

Two separate contracts demonstrating identity-style soulbound NFTs and a fungible-batch game asset collection, with metadata on **IPFS via Pinata** and deployment on **Sepolia**.

## Contracts

| File | Standard | Purpose |
|------|----------|---------|
| `contracts/SoulboundVisitCardERC721.sol` | ERC-721 | One soulbound visit card per student; owner-only mint |
| `contracts/GameCharacterCollectionERC1155.sol` | ERC-1155 | 10 character IDs; batch mint & batch transfer |

## Image formats

Store images **off-chain** and reference them in JSON metadata:

| Format | Recommendation |
|--------|----------------|
| **PNG** | Default for illustrations and visit cards (512×512 or 1024×1024) |
| **JPEG** | Photos; no transparency |
| **WebP** | Optional; smaller files |

Avoid SVG (script injection risk on some marketplaces) and uncommon formats (AVIF, TIFF).

Placeholder PNGs can be generated with `npm run generate:assets` — replace with your own art before Pinata upload.

## Metadata layout

```
metadata/
  visit-card/1.json          # studentName, studentID, course, year
  game-characters/1.json … 10.json   # color, speed, strength, rarity
assets/
  visit-card.png
  characters/01.png … 10.png
```

ERC-721 `tokenURI` points to a single JSON file (e.g. `ipfs://…/1.json`).

ERC-1155 `uri(id)` resolves to `baseURI + id + ".json"` (e.g. `ipfs://…/3.json`).

### How metadata is stored

Images and JSON live **off-chain on IPFS** (Pinata). Contracts store only **URI strings** on-chain—not image bytes or attribute values. Wallets fetch the URI, load JSON from IPFS, then load the image from the `"image"` field.

See [answers.md](answers.md) for IPFS CIDs, gateway links, field-level JSON structure, and Sepolia transaction proof.

## Prerequisites

```bash
npm install
cp example.env .env
# Edit .env with Sepolia RPC, private key, student wallet, Pinata JWT
```

## Local workflow

```bash
npm run generate:assets
npx hardhat test
npx hardhat run scripts/deployVisitCard.js
# Set GAME_CHARACTERS_BASE_URI=ipfs://QmLocalTest/ in .env for local metadata
npx hardhat run scripts/deployGameCharacters.js
# Set contract addresses in .env, then:
npx hardhat run scripts/mintAndDistribute.js
```

## Pinata upload

1. Create a JWT at [Pinata](https://app.pinata.cloud/).
2. Set `PINATA_JWT` in `.env`.
3. Run:

```bash
npm run generate:assets
npm run upload:pinata
```

4. Copy the printed `VISIT_CARD_URI`, `GAME_CHARACTERS_BASE_URI`, and `IMAGE_BASE_URI` into `.env`.

## Sepolia deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for the ordered checklist and proof-of-functionality table.

```powershell
npx hardhat run scripts/deployVisitCard.js --network sepolia
npx hardhat run scripts/deployGameCharacters.js --network sepolia
npx hardhat run scripts/mintAndDistribute.js --network sepolia
```

Optional verification:

```bash
npx hardhat verify --network sepolia <VISIT_CARD_CONTRACT>
npx hardhat verify --network sepolia <GAME_CHARACTERS_CONTRACT> "<GAME_CHARACTERS_BASE_URI>"
```

## Prove soulbound behavior

A failed on-chain `transferFrom` is documented in [answers.md](answers.md). To reproduce:

```bash
npx hardhat run scripts/proveSoulboundRevert.js --network sepolia
```

The transaction should **revert** with `SoulboundTransferNotAllowed` (Etherscan status: Fail).

## Scripts

| Script | Description |
|--------|-------------|
| `generatePlaceholderImages.js` | Create PNG placeholders under `assets/` |
| `uploadToPinata.js` | Upload assets + metadata; patch image URIs |
| `deployVisitCard.js` | Deploy ERC-721 |
| `deployGameCharacters.js` | Deploy ERC-1155 with base URI |
| `mintAndDistribute.js` | Mint visit card, batch mint 10 characters, batch transfer 2 to student |
| `proveSoulboundRevert.js` | Send a reverting `transferFrom` for soulbound proof |

## What to submit

| Include | Path |
|---------|------|
| ERC-721 contract | `contracts/SoulboundVisitCardERC721.sol` |
| ERC-1155 contract | `contracts/GameCharacterCollectionERC1155.sol` |
| Deployment & mint scripts | `scripts/` |
| Setup & usage | `README.md`, `DEPLOYMENT.md` |
| Tx hashes & metadata proof | `answers.md` |
| Metadata JSON | `metadata/` |
| Tests (optional) | `test/` |

Do **not** commit `.env` (secrets). Use `example.env` as a template.

## License

MIT
