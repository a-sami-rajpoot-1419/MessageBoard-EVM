import { network } from "hardhat";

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

  console.log("Next: copy the address into your frontend config, or re-run the local deploy script which writes artifacts automatically.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
