/* eslint-disable */
const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  const UniversityBacklog = await hre.ethers.getContractFactory("UniversityBacklog");
  const adminAddress = deployer.address; // Use deployer as admin for now
  const universityBacklog = await UniversityBacklog.deploy(adminAddress);

  await universityBacklog.waitForDeployment();

  console.log("UniversityBacklog deployed to:", await universityBacklog.getAddress());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
