const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SoulboundVisitCardERC721", function () {
  const TOKEN_URI = "ipfs://QmExample/visit-card/1.json";

  async function deploy() {
    const [owner, student, other] = await ethers.getSigners();
    const VisitCard = await ethers.getContractFactory("SoulboundVisitCardERC721");
    const visitCard = await VisitCard.deploy();
    await visitCard.waitForDeployment();
    return { visitCard, owner, student, other };
  }

  it("mints one visit card with metadata URI", async function () {
    const { visitCard, owner, student } = await deploy();
    await expect(visitCard.connect(owner).mintVisitCard(student.address, TOKEN_URI))
      .to.emit(visitCard, "Transfer")
      .withArgs(ethers.ZeroAddress, student.address, 0n);

    expect(await visitCard.ownerOf(0n)).to.equal(student.address);
    expect(await visitCard.tokenURI(0n)).to.equal(TOKEN_URI);
    expect(await visitCard.balanceOf(student.address)).to.equal(1n);
  });

  it("rejects mint from non-owner", async function () {
    const { visitCard, student, other } = await deploy();
    await expect(
      visitCard.connect(other).mintVisitCard(student.address, TOKEN_URI)
    ).to.be.revertedWithCustomError(visitCard, "OwnableUnauthorizedAccount");
  });

  it("blocks transfers after mint", async function () {
    const { visitCard, owner, student, other } = await deploy();
    await visitCard.connect(owner).mintVisitCard(student.address, TOKEN_URI);

    await expect(
      visitCard.connect(student).transferFrom(student.address, other.address, 0n)
    ).to.be.revertedWithCustomError(visitCard, "SoulboundTransferNotAllowed");

    await expect(
      visitCard.connect(student)["safeTransferFrom(address,address,uint256)"](
        student.address,
        other.address,
        0n
      )
    ).to.be.revertedWithCustomError(visitCard, "SoulboundTransferNotAllowed");
  });

  it("blocks approvals", async function () {
    const { visitCard, owner, student, other } = await deploy();
    await visitCard.connect(owner).mintVisitCard(student.address, TOKEN_URI);

    await expect(
      visitCard.connect(student).approve(other.address, 0n)
    ).to.be.revertedWithCustomError(visitCard, "ApprovalsDisabled");

    await expect(
      visitCard.connect(student).setApprovalForAll(other.address, true)
    ).to.be.revertedWithCustomError(visitCard, "ApprovalsDisabled");
  });
});
