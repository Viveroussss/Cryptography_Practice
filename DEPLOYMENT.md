# Sepolia deployment runbook

Follow this order after configuring `.env` from `example.env`.

## 1. Prepare metadata (Pinata)

```bash
npm install
npm run generate:assets
npm run upload:pinata
```

Add to `.env`:

- `VISIT_CARD_URI`
- `GAME_CHARACTERS_BASE_URI` (must end with `/`)
- `STUDENT_WALLET`
- `SEPOLIA_RPC_URL`, `SEPOLIA_PRIVATE_KEY`

## 2. Deploy contracts

```bash
npx hardhat run scripts/deployVisitCard.js --network sepolia
```

Set `VISIT_CARD_CONTRACT` in `.env`.

```bash
npx hardhat run scripts/deployGameCharacters.js --network sepolia
```

Set `GAME_CHARACTERS_CONTRACT` in `.env`.

## 3. Mint and distribute

```bash
npx hardhat run scripts/mintAndDistribute.js --network sepolia
```

This script:

1. Mints **one** soulbound ERC-721 visit card to `STUDENT_WALLET`.
2. **Batch mints** 10 ERC-1155 characters (IDs 1–10, quantity 1 each) to the deployer.
3. **Batch transfers** character IDs `1` and `2` to `STUDENT_WALLET`.

## 4. Verify on Etherscan (optional)

```bash
npx hardhat verify --network sepolia %VISIT_CARD_CONTRACT%
npx hardhat verify --network sepolia %GAME_CHARACTERS_CONTRACT% "%GAME_CHARACTERS_BASE_URI%"
```

PowerShell: `$env:VISIT_CARD_CONTRACT="0x..."`

## 5. Proof of functionality

Record links after you run on Sepolia:

| Step | What to capture | Your link / tx hash |
|------|-----------------|---------------------|
| ERC-721 deploy | `SoulboundVisitCardERC721` | [0xf8dE37bc6b4D19355DD39d518470df4b3250F070](https://sepolia.etherscan.io/address/0xf8dE37bc6b4D19355DD39d518470df4b3250F070) |
| ERC-1155 deploy | `GameCharacterCollectionERC1155` | [0xf5a860C7cA2eB6Deab8a4A4Eb48382dDcA782eBa](https://sepolia.etherscan.io/address/0xf5a860C7cA2eB6Deab8a4A4Eb48382dDcA782eBa) |
| ERC-721 mint | `mintVisitCard` to student | [0xef666f9c0e24d7462560d40144b901402bf99050ee74027d43cc0a22a309f83b](https://sepolia.etherscan.io/tx/0xef666f9c0e24d7462560d40144b901402bf99050ee74027d43cc0a22a309f83b) |
| Soulbound check | `transferFrom` reverts | [0x27d7c089991ce6f214cd32c288e7d3d592005bf6b4de6b4ba98202bcc56b0cbd](https://sepolia.etherscan.io/tx/0x27d7c089991ce6f214cd32c288e7d3d592005bf6b4de6b4ba98202bcc56b0cbd) (Fail) |
| ERC-1155 batch mint | `mintAllCharacters` | [0x7e82bb6df4ddcd375dd1f02ce8a70f60497d58042bd434688fedfac99b025eda](https://sepolia.etherscan.io/tx/0x7e82bb6df4ddcd375dd1f02ce8a70f60497d58042bd434688fedfac99b025eda) |
| ERC-1155 batch transfer | `safeBatchTransferFrom` (ids 1, 2) | [0xa901f9787c02e95dc56187a28d9a693e9ae6cc724f2be50cbe32b7afedfebf81](https://sepolia.etherscan.io/tx/0xa901f9787c02e95dc56187a28d9a693e9ae6cc724f2be50cbe32b7afedfebf81) |
| Student balances | 721: 1; 1155 ids 1 & 2: 1 each | Confirmed on-chain |

### View metadata

- Visit card: open `VISIT_CARD_URI` via `https://gateway.pinata.cloud/ipfs/<cid>/1.json`
- Character 3: `https://gateway.pinata.cloud/ipfs/<game-metadata-cid>/3.json`

## 6. Local tests (before Sepolia)

```bash
npx hardhat test
```

Covers owner-only mint, soulbound transfer/approval reverts, ERC-1155 `uri`, batch mint, and batch transfer.
