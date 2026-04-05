import { ethers } from "ethers";
import * as dotenv from "dotenv";
dotenv.config();

async function main() {
  const currentTimestampInSeconds = Math.round(Date.now() / 1000);
  const unlockTime = currentTimestampInSeconds + 60;

  const lockedAmount = ethers.parseEther("0.001");

  const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY!, provider);

  // We need the ABI and bytecode. Let's read it from the artifacts.
  const fs = await import("fs");
  const path = await import("path");
  const artifactPath = path.resolve("./artifacts/contracts/Lock.sol/Lock.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);
  const lock = await factory.deploy(unlockTime, { value: lockedAmount });
  
  const deployTx = lock.deploymentTransaction();
  console.log(`Deployment transaction hash: ${deployTx?.hash}`);
  
  await lock.waitForDeployment();

  console.log(
    `Lock with 0.001 ETH and unlock timestamp ${unlockTime} deployed to ${await lock.getAddress()}`
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
