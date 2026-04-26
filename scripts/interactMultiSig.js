const hre = require("hardhat");

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Set ${name} in .env.`);
  }
  return value;
}

function parseTxIndex() {
  const raw = requireEnv("TX_INDEX");
  const txIndex = Number(raw);
  if (!Number.isInteger(txIndex) || txIndex < 0) {
    throw new Error("TX_INDEX must be a non-negative integer.");
  }
  return txIndex;
}

async function main() {
  const action = (process.env.MULTISIG_ACTION || "status").toLowerCase();
  const walletAddress = requireEnv("MULTISIG_ADDRESS");
  const wallet = await hre.ethers.getContractAt("MultiSigWallet", walletAddress);
  const [signer] = await hre.ethers.getSigners();

  console.log("MultiSig:", walletAddress);
  console.log("Action:", action);
  console.log("Signer:", signer.address);

  if (action === "submit") {
    const to = requireEnv("TX_TO");
    const valueEth = process.env.TX_VALUE_ETH || "0";
    const value = hre.ethers.parseEther(valueEth);
    const data = process.env.TX_DATA || "0x";

    const tx = await wallet.submitTransaction(to, value, data);
    console.log("submit tx:", tx.hash);
    await tx.wait();
    console.log("submitted.");
    return;
  }

  if (action === "confirm") {
    const txIndex = parseTxIndex();
    const tx = await wallet.confirmTransaction(txIndex);
    console.log("confirm tx:", tx.hash);
    await tx.wait();
    console.log("confirmed.");
    return;
  }

  if (action === "revoke") {
    const txIndex = parseTxIndex();
    const tx = await wallet.revokeConfirmation(txIndex);
    console.log("revoke tx:", tx.hash);
    await tx.wait();
    console.log("revoked.");
    return;
  }

  if (action === "execute") {
    const txIndex = parseTxIndex();
    const tx = await wallet.executeTransaction(txIndex);
    console.log("execute tx:", tx.hash);
    await tx.wait();
    console.log("executed.");
    return;
  }

  if (action === "status") {
    const required = await wallet.required();
    const txCount = await wallet.getTransactionCount();
    const owners = await wallet.getOwners();

    console.log("required confirmations:", required.toString());
    console.log("owners:", owners);
    console.log("tx count:", txCount.toString());

    if (txCount > 0n) {
      const lastIndex = txCount - 1n;
      const lastTx = await wallet.getTransaction(lastIndex);
      console.log("last tx index:", lastIndex.toString());
      console.log("last tx to:", lastTx.to);
      console.log("last tx value (wei):", lastTx.value.toString());
      console.log("last tx executed:", lastTx.executed);
      console.log("last tx confirmations:", lastTx.numConfirmations.toString());
    }
    return;
  }

  throw new Error("Unsupported MULTISIG_ACTION. Use: submit|confirm|revoke|execute|status");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
