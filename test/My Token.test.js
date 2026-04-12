const { expect } = require("chai");
const hre = require("hardhat");

describe("MyToken Contract", function () {
  let MyToken;
  let myToken;
  let owner;
  let addr1;
  let addr2;
  
  const initialSupply = hre.ethers.parseEther("1000000"); 

  beforeEach(async function () {
    [owner, addr1, addr2] = await hre.ethers.getSigners();

    MyToken = await hre.ethers.getContractFactory("MyToken");
    myToken = await MyToken.deploy(initialSupply);
    await myToken.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should assign the total supply of tokens to the owner", async function () {
      const ownerBalance = await myToken.balanceOf(owner.address);
      expect(await myToken.totalSupply()).to.equal(ownerBalance);
    });

    it("Should set the correct initial supply", async function () {
      expect(await myToken.balanceOf(owner.address)).to.equal(initialSupply);
    });
  });

  describe("Transactions", function () {
    it("Should transfer tokens between accounts", async function () {
      await myToken.transfer(addr1.address, hre.ethers.parseEther("50"));
      expect(await myToken.balanceOf(addr1.address)).to.equal(hre.ethers.parseEther("50"));

      await myToken.connect(addr1).transfer(addr2.address, hre.ethers.parseEther("50"));
      expect(await myToken.balanceOf(addr2.address)).to.equal(hre.ethers.parseEther("50"));
    });

    it("Should fail if sender doesn't have enough tokens", async function () {
      const initialOwnerBalance = await myToken.balanceOf(owner.address);

      await expect(
        myToken.connect(addr1).transfer(owner.address, hre.ethers.parseEther("1"))
      ).to.be.revertedWithCustomError(myToken, "ERC20InsufficientBalance");

      expect(await myToken.balanceOf(owner.address)).to.equal(initialOwnerBalance);
    });
  });

  describe("Minting", function () {
    it("Should allow the owner to mint new tokens", async function () {
      await myToken.mint(addr1.address, hre.ethers.parseEther("500"));
      expect(await myToken.balanceOf(addr1.address)).to.equal(hre.ethers.parseEther("500"));
    });

    it("Should fail if non-owner tries to mint", async function () {
      await expect(
        myToken.connect(addr1).mint(addr1.address, hre.ethers.parseEther("500"))
      ).to.be.revertedWithCustomError(myToken, "OwnableUnauthorizedAccount");
    });
  });
});