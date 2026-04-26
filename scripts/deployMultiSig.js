const hre = require("hardhat");

function parseOwners(rawOwners) {
  if (!rawOwners) {
    throw new Error("MULTISIG_OWNERS is required (comma-separated addresses).");
  }

  const owners = rawOwners
    .split(",")
    .map((owner) => owner.trim())
    .filter(Boolean);

  if (owners.length === 0) {
    throw new Error("MULTISIG_OWNERS must contain at least one address.");
  }

  return owners;
}

function parseRequired(rawRequired, ownerCount) {
  if (!rawRequired) {
    throw new Error("MULTISIG_REQUIRED is required (integer confirmations threshold).");
  }

  const required = Number(rawRequired);
  if (!Number.isInteger(required) || required <= 0 || required > ownerCount) {
    throw new Error("MULTISIG_REQUIRED must be an integer between 1 and owners.length.");
  }

  return required;
}

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const owners = parseOwners(process.env.MULTISIG_OWNERS);
  const required = parseRequired(process.env.MULTISIG_REQUIRED, owners.length);

  console.log("Deploying MultiSigWallet with account:", deployer.address);
  console.log("Owners:", owners);
  console.log("Required confirmations:", required);

  const MultiSigWallet = await hre.ethers.getContractFactory("MultiSigWallet");
  const wallet = await MultiSigWallet.deploy(owners, required);
  await wallet.waitForDeployment();

  console.log("MultiSigWallet deployed to:", await wallet.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
