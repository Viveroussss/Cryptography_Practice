# Upgradeable MyToken (UUPS) — deployment and validation

This project uses the **UUPS** (Universal Upgradeable Proxy Standard) pattern: an ERC-1967 proxy (`MyTokenProxy`) delegates to a logic contract (`MyTokenV1` / `MyTokenV2`). Upgrades are authorized by `onlyOwner` via `upgradeToAndCall` on the implementation, executed through the proxy.

## Contracts

| Contract | Role |
|----------|------|
| `MyTokenV1.sol` | Initial ERC20 + `mint` + UUPS hooks |
| `MyTokenProxy.sol` | Thin `ERC1967Proxy` wrapper |
| `MyTokenV2.sol` | Extends V1; adds `version()` → `"V2"` (no new storage) |

The original non-upgradeable `MyToken.sol` remains for earlier assignments; the upgradeable flow uses V1/V2 + proxy.

## Prerequisites

- Node.js and `npm install`
- For Sepolia: `SEPOLIA_RPC_URL` and `SEPOLIA_PRIVATE_KEY` in `.env` (never commit keys)
- Optional: `ETHERSCAN_API_KEY` in `.env` for `npx hardhat verify` on Etherscan

## Local network (Hardhat)

```bash
npx hardhat test
```

```bash
npx hardhat run scripts/deployProxy.js
```

Copy the printed **MyTokenProxy (token address)**. Then:

```bash
set PROXY_ADDRESS=0xYourProxy
npx hardhat run scripts/interactProxy.js
```

```bash
set PROXY_ADDRESS=0xYourProxy
npx hardhat run scripts/upgradeToV2.js
```

PowerShell: `$env:PROXY_ADDRESS="0x..."` instead of `set`.

## Sepolia (MetaMask)

1. **Deploy proxy**

   ```bash
   npx hardhat run scripts/deployProxy.js --network sepolia
   ```

   Save **implementation (V1)** and **proxy** addresses and the transaction hash from the terminal.

2. **Verify (optional)**

   ```bash
   npx hardhat verify --network sepolia <V1_IMPLEMENTATION_ADDRESS>
   npx hardhat verify --network sepolia <PROXY_ADDRESS> <V1_IMPLEMENTATION_ADDRESS> "<INIT_DATA_HEX_FROM_DEPLOY_LOG>"
   ```

   The deploy script prints example `verify` commands. `INIT_DATA_HEX` is the `initialize(uint256)` calldata used in the proxy constructor.

3. **Mint and transfer (V1 via proxy)**  
   Import the **proxy** address as a custom token in MetaMask (or use `cast send` / Hardhat console). The deployer owns the contract: call `mint` and `transfer` on the **proxy** address. Capture **Etherscan** links for those transactions.

4. **Upgrade to V2**

   ```bash
   set PROXY_ADDRESS=0xYourProxy
   npx hardhat run scripts/upgradeToV2.js --network sepolia
   ```

   Save the **upgrade** tx hash and the new **V2 implementation** address.

5. **Validate**

   - Read `balanceOf` for the same accounts before/after upgrade — balances must match (state lives on the proxy).
   - On Etherscan → proxy contract → **Read contract** → if ABI includes `version`, call `version()` and expect `V2`.  
   - Or use `upgradeToV2.js` output: it prints `version()` after upgrade.

## Deliverables checklist (screenshots / links)

Fill in after you run on Sepolia:

| Item | Notes |
|------|--------|
| Mint tx (proxy) | Etherscan link |
| Transfer tx (proxy) | Etherscan link |
| Upgrade tx | Etherscan link |
| Balances after upgrade | Screenshot or `balanceOf` readouts |
| `version()` after upgrade | Should return `V2` |

## Pattern note (Transparent vs UUPS)

This repo implements **UUPS** (upgrade logic on the implementation, minimal proxy). **Transparent** proxies use a separate `ProxyAdmin`; if your course requires Transparent specifically, say so and the project can be adapted with `@openzeppelin/contracts` proxy admin helpers.
