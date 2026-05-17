const hre = require("hardhat");
require("dotenv").config();

async function main() {
  const baseURI = process.env.GAME_CHARACTERS_BASE_URI;
  if (!baseURI) {
    throw new Error("GAME_CHARACTERS_BASE_URI is required in .env (must end with /)");
  }
  if (!baseURI.endsWith("/")) {
    throw new Error("GAME_CHARACTERS_BASE_URI must end with /");
  }

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying GameCharacterCollectionERC1155 with:", deployer.address);
  console.log("Base URI:", baseURI);

  const GameCharacters = await hre.ethers.getContractFactory("GameCharacterCollectionERC1155");
  const collection = await GameCharacters.deploy(baseURI);
  await collection.waitForDeployment();

  const address = await collection.getAddress();
  console.log("GameCharacterCollectionERC1155 deployed to:", address);
  console.log("Set GAME_CHARACTERS_CONTRACT=" + address + " in .env");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
