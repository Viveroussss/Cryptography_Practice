import { ethers } from "ethers";
import * as dotenv from "dotenv";
dotenv.config();

async function main() {
  const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY!, provider);

  const fs = await import("fs");
  const path = await import("path");
  const artifactPath = path.resolve("./artifacts/contracts/Greeter.sol/Greeter.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);
  
  const name = "Vlada";
  console.log(`Deploying Greeter with name: ${name}...`);
  const greeter = await factory.deploy(name);
  
  const deployTx = greeter.deploymentTransaction();
  console.log(`Deployment transaction hash: ${deployTx?.hash}`);
  
  await greeter.waitForDeployment();
  const address = await greeter.getAddress();
  console.log(`Greeter deployed to: ${address}`);

  // Interact with the contract
  const contract = new ethers.Contract(address, artifact.abi, wallet);
  const greeting = await contract.greet();
  console.log(`Calling greet() returned: "${greeting}"`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
