# Multi-Signature Wallet Assignment

## Step 1: Research and Planning

### What is a multi-signature wallet?
A multi-signature (multi-sig) wallet is a smart contract wallet that requires approval from multiple predefined owners before a transaction is executed. Instead of trusting one private key, control is distributed across several participants.

### Why it matters in DeFi and governance
- Reduces single-key risk for treasury and protocol funds.
- Makes insider abuse and unilateral fund movement harder.
- Creates transparent on-chain approval records (who approved, when, and what).
- Fits DAO or team governance where collective approvals are required.

### Design patterns from established open-source wallets
From widely used implementations such as Gnosis Safe and classic MultiSigWallet designs, common secure patterns include:
- Owner allowlist (`isOwner`) + owner list (`owners`).
- Configurable threshold (`required`) where `required <= owners.length`.
- Explicit transaction queue with per-transaction state.
- Per-owner confirmation tracking to prevent duplicate approvals.
- Revocation before execution.
- Event logs for full auditability.
- Strict access control (`onlyOwner`) and lifecycle checks.

### Requirements chosen for this implementation
- **Owners model:** fixed owners defined in constructor (no dynamic add/remove).
- **Threshold:** minimum confirmations set at deployment (`required`).
- **Transaction lifecycle:** submit -> confirm -> optional revoke -> execute.
- **Asset scope:** Ether-focused transfers, with generic `data` field retained for extensibility.

## Step 2: Contract Design

Contract file: `contracts/MultiSigWallet.sol`

### State and data structures
- `address[] public owners`
- `mapping(address => bool) public isOwner`
- `uint256 public required`
- `Transaction[] public transactions`
- `mapping(uint256 => mapping(address => bool)) public isConfirmed`

`Transaction` struct:
- `to`: destination address
- `value`: Ether amount in wei
- `data`: calldata payload
- `executed`: execution status
- `numConfirmations`: approval count

### Core functions
- `submitTransaction(address to, uint256 value, bytes data)`
- `confirmTransaction(uint256 txIndex)`
- `revokeConfirmation(uint256 txIndex)`
- `executeTransaction(uint256 txIndex)`
- `getOwners()`, `getTransactionCount()`, `getTransaction(txIndex)`
- `receive()` to accept Ether deposits

### Access control and lifecycle constraints
- `onlyOwner`: only owner accounts can submit/confirm/revoke/execute.
- `txExists`: tx index must be valid.
- `notExecuted`: prevents post-execution mutation.
- `notConfirmed`: prevents duplicate confirmations by same owner.

## Step 3: Solidity Implementation (0.8.x)

Implemented in Solidity `^0.8.28` with custom errors:
- `NotOwner`
- `TxDoesNotExist`
- `TxAlreadyExecuted`
- `TxAlreadyConfirmed`
- `TxNotConfirmed`
- `InvalidOwners`
- `InvalidRequiredConfirmations`
- `TxExecutionFailed`

### Security and correctness choices
- Constructor validates owners are non-zero and unique.
- Constructor validates threshold bounds (`required > 0 && required <= owners.length`).
- Confirmations are tracked per owner per tx to block duplicates.
- Revocation allowed only before execution and only if previously confirmed.
- Execution requires threshold confirmations.
- Checks-effects-interactions used in execution:
  - Check threshold
  - Set `executed = true`
  - Perform external call
  - Revert if call fails
- Event logging implemented for:
  - `Deposit`
  - `SubmitTransaction`
  - `ConfirmTransaction`
  - `RevokeConfirmation`
  - `ExecuteTransaction`

## Step 4: Testing

Test file: `test/MultiSigWallet.test.js`

### Unit test coverage
- Deployment and initialization:
  - Correct owners and threshold.
  - Invalid constructor cases (empty owners, duplicate owner, zero owner, invalid threshold).
- Submission:
  - Owner can submit transaction and event is emitted.
- Confirmation and revocation:
  - Multiple owners can confirm.
  - Duplicate confirmation is rejected.
  - Revocation works only when previously confirmed and not executed.
- Execution:
  - Rejected before reaching threshold.
  - Executes once threshold met.
  - Marks transaction executed and transfers Ether correctly.
  - Rejects re-execution of already executed transaction.
- Access control:
  - Non-owners cannot submit, confirm, revoke, or execute.
- Invalid transaction handling:
  - Invalid tx indexes revert.
- External call failure path:
  - A reverting target contract causes `TxExecutionFailed`.

### Assertions used
- State assertions (`required`, owner flags, confirmations, executed status).
- Balance assertions (recipient receives expected Ether).
- Event assertions for lifecycle actions.
- Revert assertions for unauthorized and invalid operations.

## Step 5: Deployment and Usage

From project root:

1. Compile
   - `npx hardhat compile`
2. Run tests
   - `npx hardhat test`
3. Typical interaction flow in scripts/console:
   - Deploy with `owners` and `required`
   - Send Ether to wallet address
   - Submit transaction
   - Confirm by enough owners
   - Execute transaction

### Automated deployment script
Added script: `scripts/deployMultiSig.js`

Set environment values:
- `MULTISIG_OWNERS=0xOwner1,0xOwner2,0xOwner3`
- `MULTISIG_REQUIRED=2`

Run deployments:
- Local: `npm run deploy:multisig`
- Sepolia: `npm run deploy:multisig -- --network sepolia`

### Automated interaction script
Added script: `scripts/interactMultiSig.js`

Set env values first:
- `MULTISIG_ADDRESS=0xYourMultiSigAddress`
- `MULTISIG_ACTION=status|submit|confirm|revoke|execute`
- For submit: `TX_TO`, `TX_VALUE_ETH`, optional `TX_DATA`
- For confirm/revoke/execute: `TX_INDEX`

Usage examples:
- Wallet status: `npm run interact:multisig`
- Submit tx: `MULTISIG_ACTION=submit npm run interact:multisig`
- Confirm tx 0: `MULTISIG_ACTION=confirm TX_INDEX=0 npm run interact:multisig`
- Revoke tx 0: `MULTISIG_ACTION=revoke TX_INDEX=0 npm run interact:multisig`
- Execute tx 0: `MULTISIG_ACTION=execute TX_INDEX=0 npm run interact:multisig`

## Security Considerations and Addressed Risks

- **Single point of failure mitigation:** no single key can move funds.
- **Unauthorized access protection:** owner-only function gating.
- **Duplicate voting prevention:** per-owner confirmation bitmap by tx.
- **Premature execution prevention:** threshold enforced before call.
- **Post-execution mutation prevention:** immutable executed state.
- **Auditability:** all major state transitions emit events.
- **External call safety:** failed calls revert the transaction.

## Reflection

Multi-sig wallets significantly improve operational security for decentralized applications by requiring collective approval for sensitive actions. They are especially important for protocol treasuries, DAO governance operations, and shared custody setups. The fixed-owner model used here is intentionally simpler and easier to reason about, though it is less flexible than dynamic membership models used in production systems.

For larger real-world deployments, teams typically add richer governance controls (owner management, modules, timelocks, spending limits, and off-chain signature aggregation) to balance flexibility with security.