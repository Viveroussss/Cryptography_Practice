const { expect } = require("chai");
const hre = require("hardhat");

describe("MyToken UUPS proxy", function () {
  const initialSupply = hre.ethers.parseEther("1000000");

  async function deployProxy() {
    const [owner, addr1, addr2] = await hre.ethers.getSigners();
    const MyTokenV1 = await hre.ethers.getContractFactory("MyTokenV1");
    const impl = await MyTokenV1.deploy();
    await impl.waitForDeployment();
    const initData = MyTokenV1.interface.encodeFunctionData("initialize", [initialSupply]);
    const MyTokenProxy = await hre.ethers.getContractFactory("MyTokenProxy");
    const proxy = await MyTokenProxy.deploy(await impl.getAddress(), initData);
    await proxy.waitForDeployment();
    const proxyAddress = await proxy.getAddress();
    const token = MyTokenV1.attach(proxyAddress);
    return { owner, addr1, addr2, impl, proxy, token, proxyAddress };
  }

  it("mints initial supply to deployer and supports transfer", async function () {
    const { owner, addr1, addr2, token } = await deployProxy();
    expect(await token.balanceOf(owner.address)).to.equal(initialSupply);

    await token.transfer(addr1.address, hre.ethers.parseEther("50"));
    expect(await token.balanceOf(addr1.address)).to.equal(hre.ethers.parseEther("50"));

    await token.connect(addr1).transfer(addr2.address, hre.ethers.parseEther("50"));
    expect(await token.balanceOf(addr2.address)).to.equal(hre.ethers.parseEther("50"));
  });

  it("allows owner to mint through proxy", async function () {
    const { owner, addr1, token } = await deployProxy();
    await token.mint(addr1.address, hre.ethers.parseEther("500"));
    expect(await token.balanceOf(addr1.address)).to.equal(hre.ethers.parseEther("500"));
  });

  it("upgrades to V2 and preserves balances; version() returns V2", async function () {
    const { owner, addr1, token, proxyAddress } = await deployProxy();

    await token.transfer(addr1.address, hre.ethers.parseEther("12345"));
    const before = await token.balanceOf(addr1.address);

    const MyTokenV2 = await hre.ethers.getContractFactory("MyTokenV2");
    const v2Impl = await MyTokenV2.deploy();
    await v2Impl.waitForDeployment();

    await token.upgradeToAndCall(await v2Impl.getAddress(), "0x");

    const tokenV2 = await hre.ethers.getContractAt("MyTokenV2", proxyAddress);
    expect(await tokenV2.version()).to.equal("V2");
    expect(await tokenV2.balanceOf(addr1.address)).to.equal(before);
    expect(await tokenV2.balanceOf(owner.address)).to.equal(
      initialSupply - hre.ethers.parseEther("12345")
    );
  });
});
