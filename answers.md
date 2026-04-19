## Sepolia Evidence Collected

Proxy (token) address used:
- `0xc46139AF547d84dC00900A06b8ccd2FB2587150D`
- Explorer: https://sepolia.etherscan.io/address/0xc46139AF547d84dC00900A06b8ccd2FB2587150D

### 1) Token minting and transfer on V1 proxy

- Mint tx: `0xb8047e660e4798cba2c2519801df47f8eb7b19c7fd7bb3cd3b94995e13c9f276`
- View on Etherscan: https://sepolia.etherscan.io/tx/0xb8047e660e4798cba2c2519801df47f8eb7b19c7fd7bb3cd3b94995e13c9f276
- Transfer tx: `0xa207a1e1336d1b428aa66a2017af0034846048b1fca3f2426bb7b592d22576df`
- View on Etherscan: https://sepolia.etherscan.io/tx/0xa207a1e1336d1b428aa66a2017af0034846048b1fca3f2426bb7b592d22576df

Log output:
- Minting 100.0 to `0xA445b667bff6727cEf477013829284896C6979A1`
- Transferring 10.0 from `0xA445b667bff6727cEf477013829284896C6979A1` to `0x000000000000000000000000000000000000dEaD`
- Balance mint recipient: `1000090.0`
- Balance transfer recipient: `10.0`

### 2) Successful upgrade transaction

- Upgrade tx: `0x3af786c7bd1173e2ea31871061c292df0cf4ea387fa44168f7f104692fd4d1c1`
- View on Etherscan: https://sepolia.etherscan.io/tx/0x3af786c7bd1173e2ea31871061c292df0cf4ea387fa44168f7f104692fd4d1c1

Implementation addresses:
- V1: `0x58af32Cc23357630aa3629569F690Aa5059A59BD`
- V1 Explorer: https://sepolia.etherscan.io/address/0x58af32Cc23357630aa3629569F690Aa5059A59BD
- V2: `0xaC63D26845356d086131A92960A67A328334098D`
- V2 Explorer: https://sepolia.etherscan.io/address/0xaC63D26845356d086131A92960A67A328334098D

Log output:
- upgradeToAndCall tx: `0x3af786c7bd1173e2ea31871061c292df0cf4ea387fa44168f7f104692fd4d1c1`
- Upgrade confirmed.

### 3) Token balances after upgrade

Post-upgrade reads from proxy:
- deployer balance: `1000090.0`
- dead balance: `10.0`
- totalSupply: `1000100.0`

These match expected state persistence through proxy upgrade.

### 4) Output of version() function after upgrade

Post-upgrade call through proxy:
- version() via proxy: `V2`
- Additional direct read confirms: version: `V2`