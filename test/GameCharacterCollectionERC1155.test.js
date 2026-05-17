const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GameCharacterCollectionERC1155", function () {
  const BASE_URI = "ipfs://QmGameMeta/";

  async function deploy() {
    const [owner, student, other] = await ethers.getSigners();
    const GameCharacters = await ethers.getContractFactory("GameCharacterCollectionERC1155");
    const game = await GameCharacters.deploy(BASE_URI);
    await game.waitForDeployment();
    return { game, owner, student, other };
  }

  it("returns ERC-1155 metadata URI per token id", async function () {
    const { game } = await deploy();
    expect(await game.uri(1n)).to.equal(`${BASE_URI}1.json`);
    expect(await game.uri(10n)).to.equal(`${BASE_URI}10.json`);
    await expect(game.uri(11n)).to.be.revertedWithCustomError(game, "InvalidTokenId");
  });

  it("batch mints 10 distinct characters", async function () {
    const { game, owner } = await deploy();
    await game.connect(owner).mintAllCharacters(owner.address);

    for (let id = 1; id <= 10; id++) {
      expect(await game.balanceOf(owner.address, id)).to.equal(1n);
    }
  });

  it("batch transfers two characters to student", async function () {
    const { game, owner, student } = await deploy();
    await game.connect(owner).mintAllCharacters(owner.address);

    await game
      .connect(owner)
      .safeBatchTransferFrom(owner.address, student.address, [1n, 2n], [1n, 1n], "0x");

    expect(await game.balanceOf(student.address, 1n)).to.equal(1n);
    expect(await game.balanceOf(student.address, 2n)).to.equal(1n);
    expect(await game.balanceOf(owner.address, 1n)).to.equal(0n);
    expect(await game.balanceOf(owner.address, 3n)).to.equal(1n);
  });

  it("rejects batch mint from non-owner", async function () {
    const { game, student, other } = await deploy();
    await expect(game.connect(other).mintAllCharacters(student.address)).to.be.revertedWithCustomError(
      game,
      "OwnableUnauthorizedAccount"
    );
  });
});
