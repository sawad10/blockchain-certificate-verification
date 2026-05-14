const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const CertificateVerification = await hre.ethers.getContractFactory("CertificateVerification");
  const contract = await CertificateVerification.deploy();
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log("CertificateVerification deployed to:", contractAddress);

  const contractData = {
    address: contractAddress,
    abi: JSON.parse(contract.interface.formatJson())
  };

  const backendPath = path.join(__dirname, "../../backend/contract.json");
  const frontendPath = path.join(__dirname, "../../frontend/src/contract.json");

  fs.writeFileSync(backendPath, JSON.stringify(contractData, null, 2));
  fs.writeFileSync(frontendPath, JSON.stringify(contractData, null, 2));

  console.log("Contract data saved to backend and frontend");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
