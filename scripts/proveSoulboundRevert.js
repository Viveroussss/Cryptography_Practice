const hre = require("hardhat");
require("dotenv").config();

async function main() {
  const visitCardAddress = process.env.VISIT_CARD_CONTRACT;
  if (!visitCardAddress) {
    throw new Error("VISIT_CARD_CONTRACT is required in .env");
  }

  const [owner] = await hre.ethers.getSigners();
  const visitCard = await hre.ethers.getContractAt("SoulboundVisitCardERC721", visitCardAddress);

  const tokenId = 0n;
  const from = await visitCard.ownerOf(tokenId);
  const dummyRecipient = "0x0000000000000000000000000000000000000001";

  console.log("Owner of token", tokenId.toString(), ":", from);
  console.log("Attempting transferFrom ->", dummyRecipient, "(should revert)");

  // Send without pre-flight simulation so the revert is recorded on-chain.
  const data = visitCard.interface.encodeFunctionData("transferFrom", [
    from,
    dummyRecipient,
    tokenId,
  ]);
  const tx = await owner.sendTransaction({
    to: visitCardAddress,
    data,
    gasLimit: 200000n,
  });

  try {
    const receipt = await tx.wait();
    if (receipt.status === 0) {
      console.log("FAILED_TX_HASH=" + receipt.hash);
    } else {
      console.log("Unexpected: transfer succeeded, tx:", receipt.hash);
    }
  } catch (err) {
    const hash = err.receipt?.hash || err.transaction?.hash;
    if (hash) {
      console.log("FAILED_TX_HASH=" + hash);
      console.log("Etherscan:", "https://sepolia.etherscan.io/tx/" + hash);
      console.log("Status: reverted (soulbound)");
    } else {
      throw err;
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
