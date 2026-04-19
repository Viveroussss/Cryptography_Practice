const hre = require("hardhat");

/**
 * Deploys MyTokenV1 (logic) and MyTokenProxy with initialize(initialSupply).
 * Use the printed proxy address as the ERC20 token in MetaMask / explorers.
 */
async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const initialSupply = hre.ethers.parseEther("1000000");

  const MyTokenV1 = await hre.ethers.getContractFactory("MyTokenV1");
  const impl = await MyTokenV1.deploy();
  await impl.waitForDeployment();
  const implAddress = await impl.getAddress();
  console.log("MyTokenV1 implementation:", implAddress);

  const initData = MyTokenV1.interface.encodeFunctionData("initialize", [initialSupply]);

  const MyTokenProxy = await hre.ethers.getContractFactory("MyTokenProxy");
  const proxy = await MyTokenProxy.deploy(implAddress, initData);
  await proxy.waitForDeployment();
  const proxyAddress = await proxy.getAddress();
  console.log("MyTokenProxy (token address):", proxyAddress);

  const token = MyTokenV1.attach(proxyAddress);
  const bal = await token.balanceOf(deployer.address);
  console.log("Deployer token balance:", hre.ethers.formatEther(bal), "MTK");
  console.log("Owner:", await token.owner());

  console.log("\n--- For verification (example) ---");
  console.log(
    `npx hardhat verify --network <network> ${implAddress}`
  );
  console.log(
    `npx hardhat verify --network <network> ${proxyAddress} ${implAddress} "${initData}"`
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
