import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { network } from "hardhat";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const { ethers } = await network.connect();
  const [deployer] = await ethers.getSigners();

  const BlockBoard = await ethers.getContractFactory("BlockBoard");
  const blockBoard = await BlockBoard.deploy();
  await blockBoard.waitForDeployment();

  const address = await blockBoard.getAddress();
  const netInfo = await ethers.provider.getNetwork();

  console.log("Deployer:", deployer.address);
  console.log("Network:", netInfo.name, "chainId=", netInfo.chainId.toString());
  console.log("BlockBoard deployed to:", address);

  // Save deployment info for local/dev usage
  const outDir = path.resolve(__dirname, "..", "deployments");
  fs.mkdirSync(outDir, { recursive: true });

  const outPath = path.join(outDir, `blockboard.${netInfo.chainId.toString()}.json`);
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        chainId: netInfo.chainId.toString(),
        address
      },
      null,
      2
    )
  );

  // Also export ABI + address to frontend (if it exists)
  const frontendContractsDir = path.resolve(__dirname, "..", "..", "frontend", "src", "contracts");
  try {
    const artifactPath = path.resolve(__dirname, "..", "artifacts", "contracts", "BlockBoard.sol", "BlockBoard.json");
    const artifactRaw = fs.readFileSync(artifactPath, "utf8");
    const artifact = JSON.parse(artifactRaw);

    fs.mkdirSync(frontendContractsDir, { recursive: true });
    fs.writeFileSync(
      path.join(frontendContractsDir, "BlockBoard.json"),
      JSON.stringify({
        address,
        abi: artifact.abi,
        chainId: netInfo.chainId.toString()
      }, null, 2)
    );

    console.log("Wrote frontend contract config:", path.join(frontendContractsDir, "BlockBoard.json"));
  } catch (err) {
    console.log("Frontend contract export skipped:", err.message);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
