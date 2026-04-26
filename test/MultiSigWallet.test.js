const { expect } = require("chai");
const hre = require("hardhat");

describe("MultiSigWallet", function () {
  async function deployFixture() {
    const [owner1, owner2, owner3, nonOwner, recipient] = await hre.ethers.getSigners();
    const owners = [owner1.address, owner2.address, owner3.address];

    const MultiSigWallet = await hre.ethers.getContractFactory("MultiSigWallet");
    const wallet = await MultiSigWallet.deploy(owners, 2);
    await wallet.waitForDeployment();

    return { wallet, owner1, owner2, owner3, nonOwner, recipient, owners };
  }

  describe("deployment", function () {
    it("initializes owners and threshold", async function () {
      const { wallet, owners } = await deployFixture();
      expect(await wallet.required()).to.equal(2);
      expect(await wallet.getOwners()).to.deep.equal(owners);
      expect(await wallet.isOwner(owners[0])).to.equal(true);
      expect(await wallet.isOwner(owners[1])).to.equal(true);
      expect(await wallet.isOwner(owners[2])).to.equal(true);
    });

    it("reverts on invalid constructor owners", async function () {
      const [owner1] = await hre.ethers.getSigners();
      const MultiSigWallet = await hre.ethers.getContractFactory("MultiSigWallet");

      await expect(MultiSigWallet.deploy([], 1)).to.be.revertedWithCustomError(
        MultiSigWallet,
        "InvalidOwners"
      );
      await expect(
        MultiSigWallet.deploy([owner1.address, owner1.address], 1)
      ).to.be.revertedWithCustomError(MultiSigWallet, "InvalidOwners");
      await expect(
        MultiSigWallet.deploy([owner1.address, hre.ethers.ZeroAddress], 1)
      ).to.be.revertedWithCustomError(MultiSigWallet, "InvalidOwners");
    });

    it("reverts on invalid required confirmations", async function () {
      const [owner1, owner2] = await hre.ethers.getSigners();
      const MultiSigWallet = await hre.ethers.getContractFactory("MultiSigWallet");

      await expect(
        MultiSigWallet.deploy([owner1.address, owner2.address], 0)
      ).to.be.revertedWithCustomError(MultiSigWallet, "InvalidRequiredConfirmations");
      await expect(
        MultiSigWallet.deploy([owner1.address, owner2.address], 3)
      ).to.be.revertedWithCustomError(MultiSigWallet, "InvalidRequiredConfirmations");
    });
  });

  describe("transaction lifecycle", function () {
    it("submits, confirms, revokes, and executes Ether transfer", async function () {
      const { wallet, owner1, owner2, owner3, recipient } = await deployFixture();
      const depositAmount = hre.ethers.parseEther("2");
      const txValue = hre.ethers.parseEther("1");

      await expect(owner1.sendTransaction({ to: await wallet.getAddress(), value: depositAmount }))
        .to.emit(wallet, "Deposit")
        .withArgs(owner1.address, depositAmount, depositAmount);

      await expect(wallet.connect(owner1).submitTransaction(recipient.address, txValue, "0x"))
        .to.emit(wallet, "SubmitTransaction")
        .withArgs(owner1.address, 0, recipient.address, txValue, "0x");

      await expect(wallet.connect(owner1).confirmTransaction(0))
        .to.emit(wallet, "ConfirmTransaction")
        .withArgs(owner1.address, 0);

      expect(await wallet.isConfirmed(0, owner1.address)).to.equal(true);

      await expect(wallet.connect(owner1).revokeConfirmation(0))
        .to.emit(wallet, "RevokeConfirmation")
        .withArgs(owner1.address, 0);
      expect(await wallet.isConfirmed(0, owner1.address)).to.equal(false);

      await wallet.connect(owner1).confirmTransaction(0);
      await wallet.connect(owner2).confirmTransaction(0);

      const balanceBefore = await hre.ethers.provider.getBalance(recipient.address);
      await expect(wallet.connect(owner3).executeTransaction(0))
        .to.emit(wallet, "ExecuteTransaction")
        .withArgs(owner3.address, 0);

      const balanceAfter = await hre.ethers.provider.getBalance(recipient.address);
      expect(balanceAfter - balanceBefore).to.equal(txValue);

      const txData = await wallet.getTransaction(0);
      expect(txData.executed).to.equal(true);
      expect(txData.numConfirmations).to.equal(2);
    });

    it("executes call data when threshold is met", async function () {
      const { wallet, owner1, owner2 } = await deployFixture();
      const TestTarget = await hre.ethers.getContractFactory("TestTarget");
      const target = await TestTarget.deploy();
      await target.waitForDeployment();

      const callData = target.interface.encodeFunctionData("setNumber", [42n]);

      await wallet.connect(owner1).submitTransaction(await target.getAddress(), 0, callData);
      await wallet.connect(owner1).confirmTransaction(0);
      await wallet.connect(owner2).confirmTransaction(0);
      await wallet.connect(owner1).executeTransaction(0);

      expect(await target.number()).to.equal(42);
    });
  });

  describe("revert cases", function () {
    it("rejects unauthorized actions", async function () {
      const { wallet, nonOwner, owner1 } = await deployFixture();
      await wallet.connect(owner1).submitTransaction(nonOwner.address, 0, "0x");

      await expect(
        wallet.connect(nonOwner).submitTransaction(nonOwner.address, 0, "0x")
      ).to.be.revertedWithCustomError(wallet, "NotOwner");
      await expect(wallet.connect(nonOwner).confirmTransaction(0)).to.be.revertedWithCustomError(
        wallet,
        "NotOwner"
      );
      await expect(wallet.connect(nonOwner).revokeConfirmation(0)).to.be.revertedWithCustomError(
        wallet,
        "NotOwner"
      );
      await expect(wallet.connect(nonOwner).executeTransaction(0)).to.be.revertedWithCustomError(
        wallet,
        "NotOwner"
      );
    });

    it("rejects duplicate confirmations and invalid revoke", async function () {
      const { wallet, owner1 } = await deployFixture();
      await wallet.connect(owner1).submitTransaction(owner1.address, 0, "0x");
      await wallet.connect(owner1).confirmTransaction(0);

      await expect(wallet.connect(owner1).confirmTransaction(0)).to.be.revertedWithCustomError(
        wallet,
        "TxAlreadyConfirmed"
      );
      await wallet.connect(owner1).revokeConfirmation(0);
      await expect(wallet.connect(owner1).revokeConfirmation(0)).to.be.revertedWithCustomError(
        wallet,
        "TxNotConfirmed"
      );
    });

    it("rejects execute before threshold and on already executed tx", async function () {
      const { wallet, owner1, owner2, recipient } = await deployFixture();
      await owner1.sendTransaction({
        to: await wallet.getAddress(),
        value: hre.ethers.parseEther("1"),
      });

      await wallet.connect(owner1).submitTransaction(recipient.address, hre.ethers.parseEther("0.2"), "0x");
      await wallet.connect(owner1).confirmTransaction(0);

      await expect(wallet.connect(owner1).executeTransaction(0)).to.be.revertedWithCustomError(
        wallet,
        "InvalidRequiredConfirmations"
      );

      await wallet.connect(owner2).confirmTransaction(0);
      await wallet.connect(owner1).executeTransaction(0);

      await expect(wallet.connect(owner1).executeTransaction(0)).to.be.revertedWithCustomError(
        wallet,
        "TxAlreadyExecuted"
      );
    });

    it("rejects invalid transaction index", async function () {
      const { wallet, owner1 } = await deployFixture();
      await expect(wallet.connect(owner1).confirmTransaction(999)).to.be.revertedWithCustomError(
        wallet,
        "TxDoesNotExist"
      );
      await expect(wallet.connect(owner1).revokeConfirmation(999)).to.be.revertedWithCustomError(
        wallet,
        "TxDoesNotExist"
      );
      await expect(wallet.connect(owner1).executeTransaction(999)).to.be.revertedWithCustomError(
        wallet,
        "TxDoesNotExist"
      );
    });

    it("reverts when downstream call fails", async function () {
      const { wallet, owner1, owner2 } = await deployFixture();
      const TestTarget = await hre.ethers.getContractFactory("TestTarget");
      const target = await TestTarget.deploy();
      await target.waitForDeployment();

      const callData = target.interface.encodeFunctionData("willRevert");

      await wallet.connect(owner1).submitTransaction(await target.getAddress(), 0, callData);
      await wallet.connect(owner1).confirmTransaction(0);
      await wallet.connect(owner2).confirmTransaction(0);

      await expect(wallet.connect(owner1).executeTransaction(0)).to.be.revertedWithCustomError(
        wallet,
        "TxExecutionFailed"
      );
    });
  });
});
