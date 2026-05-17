# NFT Assignment — Answers & Proof of Functionality

**Network:** Sepolia testnet  
**Deployer / student wallet:** `0xA445b667bff6727cEf477013829284896C6979A1`

---

## Contract addresses

| Contract | Address | Etherscan |
|----------|---------|-----------|
| `SoulboundVisitCardERC721` | `0xf8dE37bc6b4D19355DD39d518470df4b3250F070` | https://sepolia.etherscan.io/address/0xf8dE37bc6b4D19355DD39d518470df4b3250F070 |
| `GameCharacterCollectionERC1155` | `0xf5a860C7cA2eB6Deab8a4A4Eb48382dDcA782eBa` | https://sepolia.etherscan.io/address/0xf5a860C7cA2eB6Deab8a4A4Eb48382dDcA782eBa |

---

## IPFS metadata (Pinata)

| Resource | URI |
|----------|-----|
| Images folder | `ipfs://bafybeifxc5hrt525ridnaahf2usrbh2s5cegr6vdna7zfsm2t4kssvp3ve/` |
| Visit card metadata | `ipfs://bafybeiebjclzu4i3md7ku2tqa47cjbnrseqmp3zltlo5cqq7vjeifmxpei/1.json` |
| Game characters base URI | `ipfs://bafybeihcprauenlf5ft7aghqiuqe3adofnimfcjyz4ggayswfwdt2hjumi/` |

**Gateway (browser):**

- Visit card JSON: https://gateway.pinata.cloud/ipfs/bafybeiebjclzu4i3md7ku2tqa47cjbnrseqmp3zltlo5cqq7vjeifmxpei/1.json
- Character 1 JSON: https://gateway.pinata.cloud/ipfs/bafybeihcprauenlf5ft7aghqiuqe3adofnimfcjyz4ggayswfwdt2hjumi/1.json
- Visit card image: https://gateway.pinata.cloud/ipfs/bafybeifxc5hrt525ridnaahf2usrbh2s5cegr6vdna7zfsm2t4kssvp3ve/visit-card.png

---

## Transactions

### ERC-721 — Soulbound Visit Card

| Step | Function | Tx hash | Etherscan |
|------|----------|---------|-----------|
| Contract deploy | (constructor) | *(see contract page — creation tx)* | https://sepolia.etherscan.io/address/0xf8dE37bc6b4D19355DD39d518470df4b3250F070 |
| Mint visit card to student | `mintVisitCard` | `0xef666f9c0e24d7462560d40144b901402bf99050ee74027d43cc0a22a309f83b` | https://sepolia.etherscan.io/tx/0xef666f9c0e24d7462560d40144b901402bf99050ee74027d43cc0a22a309f83b |

**Mint details:**

- Token ID: `0`
- Recipient: `0xA445b667bff6727cEf477013829284896C6979A1`
- `tokenURI`: `ipfs://bafybeiebjclzu4i3md7ku2tqa47cjbnrseqmp3zltlo5cqq7vjeifmxpei/1.json`

**Soulbound verification:** A `transferFrom` attempt was sent on-chain and **reverted** (`status: Fail` on Etherscan) with custom error `SoulboundTransferNotAllowed`.

| Step | Function | Tx hash | Etherscan |
|------|----------|---------|-----------|
| Failed transfer (soulbound) | `transferFrom` (owner → `0x00…01`, token `0`) | `0x27d7c089991ce6f214cd32c288e7d3d592005bf6b4de6b4ba98202bcc56b0cbd` | https://sepolia.etherscan.io/tx/0x27d7c089991ce6f214cd32c288e7d3d592005bf6b4de6b4ba98202bcc56b0cbd |

Approvals (`approve`, `setApprovalForAll`) also revert with `ApprovalsDisabled` (see local tests).

---

### ERC-1155 — Game Character Collection

| Step | Function | Tx hash | Etherscan |
|------|----------|---------|-----------|
| Contract deploy | (constructor) | *(see contract page — creation tx)* | https://sepolia.etherscan.io/address/0xf5a860C7cA2eB6Deab8a4A4Eb48382dDcA782eBa |
| Batch mint 10 characters | `mintAllCharacters` | `0x7e82bb6df4ddcd375dd1f02ce8a70f60497d58042bd434688fedfac99b025eda` | https://sepolia.etherscan.io/tx/0x7e82bb6df4ddcd375dd1f02ce8a70f60497d58042bd434688fedfac99b025eda |
| Batch transfer to student | `safeBatchTransferFrom` (IDs 1 & 2) | `0xa901f9787c02e95dc56187a28d9a693e9ae6cc724f2be50cbe32b7afedfebf81` | https://sepolia.etherscan.io/tx/0xa901f9787c02e95dc56187a28d9a693e9ae6cc724f2be50cbe32b7afedfebf81 |

**Batch mint:** Token IDs `1`–`10`, quantity `1` each (10 NFTs total), minted to deployer.

**Batch transfer:** Token IDs `1` and `2`, quantity `1` each, sent to student wallet.

---

## On-chain balances (after mint & distribute)

| Asset | Student wallet balance |
|-------|------------------------|
| ERC-721 visit card | `1` (token ID `0`) |
| ERC-1155 character ID `1` | `1` |
| ERC-1155 character ID `2` | `1` |
| ERC-1155 character IDs `3`–`10` | Held by deployer (`1` each) |

---

## How metadata is stored

Images and JSON are stored **off-chain on IPFS** (pinned via Pinata). The smart contracts do **not** store image bytes or attribute values on-chain—they only store a **URI string** that points to the metadata JSON.

1. **Images** (PNG) are uploaded to IPFS as a folder (`visit-card.png`, `characters/01.png` … `10.png`).
2. **JSON metadata** files reference those images in the `"image"` field using `ipfs://` links.
3. **On deploy/mint**, the contracts record URIs:
   - ERC-721: `mintVisitCard` sets `tokenURI` to the visit card JSON (e.g. `ipfs://…/1.json`).
   - ERC-1155: the constructor sets a base URI; `uri(tokenId)` returns `baseURI + tokenId + ".json"`.

Wallets and marketplaces fetch the on-chain URI, load the JSON from IPFS, then load the image URL from that JSON. This keeps gas costs low while metadata remains decentralized and marketplace-compatible.

---

## Metadata structure

### ERC-721 visit card (`1.json`)

Off-chain JSON (OpenSea-compatible) with attributes:

- `studentName`, `studentID`, `course`, `year`
- `image`: PNG on IPFS (`visit-card.png`)

### ERC-1155 game characters (`1.json` … `10.json`)

Each file has unique `name`, `description`, `image`, and attributes:

- `color`, `speed`, `strength`, `rarity`

Contract `uri(id)` returns `GAME_CHARACTERS_BASE_URI + id + ".json"`.

---

## Local tests

```bash
npx hardhat test
```

8 tests passing: soulbound transfer/approval reverts, owner-only mint, ERC-1155 batch mint, batch transfer, and `uri` resolution.

---

## Scripts used

```bash
npm run generate:assets
npm run upload:pinata
npx hardhat run scripts/deployVisitCard.js --network sepolia
npx hardhat run scripts/deployGameCharacters.js --network sepolia
npx hardhat run scripts/mintAndDistribute.js --network sepolia
```
