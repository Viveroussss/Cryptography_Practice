const hre = require("hardhat");

/**
 * Example: mint and transfer through the proxy (same as interacting with MyToken on proxy address).
 * Set PROXY_ADDRESS. Optionally MINT_TO, MINT_AMOUNT, TRANSFER_TO, TRANSFER_AMOUNT (human-readable ether units).
 */
async function main() {
  const proxyAddress = process.env.PROXY_ADDRESS;
  if (!proxyAddress) {
    throw new Error("Set PROXY_ADDRESS in .env to your MyTokenProxy address.");
  }

  const [owner] = await hre.ethers.getSigners();
  const mintTo = process.env.MINT_TO;
  const transferTo = process.env.TRANSFER_TO;
  if (!mintTo || !transferTo) {
    throw new Error("Set MINT_TO and TRANSFER_TO in env when running on live network.");
  }
  const mintAmount = process.env.MINT_AMOUNT
    ? hre.ethers.parseEther(process.env.MINT_AMOUNT)
    : hre.ethers.parseEther("100");
  const transferAmount = process.env.TRANSFER_AMOUNT
    ? hre.ethers.parseEther(process.env.TRANSFER_AMOUNT)
    : hre.ethers.parseEther("10");

  const token = await hre.ethers.getContractAt("MyTokenV1", proxyAddress);

  console.log("Proxy:", proxyAddress);
  console.log("Minting", hre.ethers.formatEther(mintAmount), "to", mintTo);
  let tx = await token.mint(mintTo, mintAmount);
  console.log("mint tx:", tx.hash);
  await tx.wait();

  console.log(
    "Transferring",
    hre.ethers.formatEther(transferAmount),
    "from",
    owner.address,
    "to",
    transferTo
  );
  tx = await token.connect(owner).transfer(transferTo, transferAmount);
  console.log("transfer tx:", tx.hash);
  await tx.wait();

  console.log("Balance mint recipient:", hre.ethers.formatEther(await token.balanceOf(mintTo)));
  console.log("Balance transfer recipient:", hre.ethers.formatEther(await token.balanceOf(transferTo)));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
