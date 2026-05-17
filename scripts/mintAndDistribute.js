const hre = require("hardhat");
require("dotenv").config();

async function main() {
  const student = process.env.STUDENT_WALLET;
  const visitCardAddress = process.env.VISIT_CARD_CONTRACT;
  const gameAddress = process.env.GAME_CHARACTERS_CONTRACT;
  const visitCardUri = process.env.VISIT_CARD_URI;

  if (!student) throw new Error("STUDENT_WALLET is required in .env");
  if (!visitCardAddress) throw new Error("VISIT_CARD_CONTRACT is required in .env");
  if (!gameAddress) throw new Error("GAME_CHARACTERS_CONTRACT is required in .env");
  if (!visitCardUri) throw new Error("VISIT_CARD_URI is required in .env");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Owner:", deployer.address);
  console.log("Student:", student);

  const visitCard = await hre.ethers.getContractAt("SoulboundVisitCardERC721", visitCardAddress);
  const game = await hre.ethers.getContractAt("GameCharacterCollectionERC1155", gameAddress);

  console.log("\n--- ERC-721: mint soulbound visit card ---");
  const mintTx = await visitCard.mintVisitCard(student, visitCardUri);
  const mintReceipt = await mintTx.wait();
  console.log("mintVisitCard tx:", mintReceipt.hash);

  console.log("\n--- ERC-1155: batch mint 10 characters to owner ---");
  const batchMintTx = await game.mintAllCharacters(deployer.address);
  const batchMintReceipt = await batchMintTx.wait();
  console.log("mintAllCharacters tx:", batchMintReceipt.hash);

  console.log("\n--- ERC-1155: batch transfer 2 characters to student ---");
  const ids = [1n, 2n];
  const amounts = [1n, 1n];
  const batchTransferTx = await game.safeBatchTransferFrom(
    deployer.address,
    student,
    ids,
    amounts,
    "0x"
  );
  const batchTransferReceipt = await batchTransferTx.wait();
  console.log("safeBatchTransferFrom tx:", batchTransferReceipt.hash);

  console.log("\n--- Balances ---");
  console.log("Student ERC-721 balance:", await visitCard.balanceOf(student));
  console.log("Student ERC-1155 id=1:", await game.balanceOf(student, 1));
  console.log("Student ERC-1155 id=2:", await game.balanceOf(student, 2));
  console.log("Owner ERC-1155 id=1:", await game.balanceOf(deployer.address, 1));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
