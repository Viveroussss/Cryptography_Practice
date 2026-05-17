const hre = require("hardhat");
require("dotenv").config();

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying SoulboundVisitCardERC721 with:", deployer.address);

  const VisitCard = await hre.ethers.getContractFactory("SoulboundVisitCardERC721");
  const visitCard = await VisitCard.deploy();
  await visitCard.waitForDeployment();

  const address = await visitCard.getAddress();
  console.log("SoulboundVisitCardERC721 deployed to:", address);
  console.log("Set VISIT_CARD_CONTRACT=" + address + " in .env");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
