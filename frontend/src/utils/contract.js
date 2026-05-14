import { ethers } from 'ethers';
import contractData from '../contract.json';

export const getContract = async () => {
  if (!window.ethereum) {
    throw new Error('MetaMask not installed');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const contract = new ethers.Contract(
    contractData.address,
    contractData.abi,
    signer
  );

  return contract;
};

export const verifyCertificateOnChain = async (certificateHash) => {
  const contract = await getContract();
  const result = await contract.verifyCertificate(certificateHash);
  return {
    exists: result[0],
    studentName: result[1],
    courseName: result[2],
    issueDate: new Date(Number(result[3]) * 1000),
    issuer: result[4],
  };
};

export const issueCertificateOnChain = async (certificateHash, studentName, courseName, issueDate) => {
  const contract = await getContract();
  const tx = await contract.issueCertificate(
    certificateHash,
    studentName,
    courseName,
    Math.floor(new Date(issueDate).getTime() / 1000)
  );
  const receipt = await tx.wait();
  return receipt;
};
