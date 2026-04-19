const hre = require("hardhat");

/**
 * Deploys MyTokenV2 and points the existing proxy to it (UUPS upgrade).
 * Requires PROXY_ADDRESS in env (or first CLI arg).
 */
async function main() {
  const proxyAddress =
    process.env.PROXY_ADDRESS || (process.argv[2] && process.argv[2].startsWith("0x") ? process.argv[2] : null);
  if (!proxyAddress) {
    throw new Error("Set PROXY_ADDRESS in .env or pass proxy address as first argument.");
  }

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer:", deployer.address);
  console.log("Proxy:", proxyAddress);

  const MyTokenV2 = await hre.ethers.getContractFactory("MyTokenV2");
  const v2 = await MyTokenV2.deploy();
  await v2.waitForDeployment();
  const v2Address = await v2.getAddress();
  console.log("MyTokenV2 implementation:", v2Address);

  const proxyAsV1 = await hre.ethers.getContractAt("MyTokenV1", proxyAddress);
  const tx = await proxyAsV1.upgradeToAndCall(v2Address, "0x");
  console.log("upgradeToAndCall tx:", tx.hash);
  await tx.wait();
  console.log("Upgrade confirmed.");

  const tokenV2 = await hre.ethers.getContractAt("MyTokenV2", proxyAddress);
  const version = await tokenV2.version();
  console.log('version() via proxy:', version);

  const bal = await tokenV2.balanceOf(deployer.address);
  console.log("Deployer balance after upgrade:", hre.ethers.formatEther(bal), "MTK");

  console.log("\n--- Verify V2 implementation ---");
  console.log(`npx hardhat verify --network <network> ${v2Address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
