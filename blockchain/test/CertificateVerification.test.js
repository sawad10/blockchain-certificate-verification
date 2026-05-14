const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CertificateVerification", function () {
  let contract;
  let owner;
  let addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    const CertificateVerification = await ethers.getContractFactory("CertificateVerification");
    contract = await CertificateVerification.deploy();
    await contract.waitForDeployment();
  });

  it("Should issue a certificate", async function () {
    const hash = ethers.id("certificate123");
    await contract.issueCertificate(
      hash,
      "John Doe",
      "Blockchain Development",
      Math.floor(Date.now() / 1000)
    );

    const [exists, studentName, courseName] = await contract.verifyCertificate(hash);
    expect(exists).to.be.true;
    expect(studentName).to.equal("John Doe");
    expect(courseName).to.equal("Blockchain Development");
  });

  it("Should not allow duplicate certificates", async function () {
    const hash = ethers.id("certificate123");
    await contract.issueCertificate(
      hash,
      "John Doe",
      "Blockchain Development",
      Math.floor(Date.now() / 1000)
    );

    await expect(
      contract.issueCertificate(
        hash,
        "Jane Doe",
        "AI/ML",
        Math.floor(Date.now() / 1000)
      )
    ).to.be.revertedWith("Certificate already exists");
  });
});
