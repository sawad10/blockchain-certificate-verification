const express = require('express');
const multer = require('multer');
const fs = require('fs');
const { ethers } = require('ethers');
const Certificate = require('../models/Certificate');
const { generateFileHash } = require('../utils/hash');
const router = express.Router();

const contractData = require('../contract.json');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed'));
    }
  }
});

router.post('/verify', async (req, res) => {
  try {
    const { certificateHash } = req.body;

    const dbCertificate = await Certificate.findOne({ certificateHash });

    const provider = new ethers.JsonRpcProvider(process.env.GANACHE_URL);
    const contract = new ethers.Contract(contractData.address, contractData.abi, provider);

    const [exists, studentName, courseName, issueDate, issuer] = await contract.verifyCertificate(certificateHash);

    if (!exists) {
      return res.json({
        valid: false,
        message: 'Certificate not found on blockchain'
      });
    }

    res.json({
      valid: true,
      blockchain: {
        studentName,
        courseName,
        issueDate: new Date(Number(issueDate) * 1000).toISOString(),
        issuer
      },
      database: dbCertificate || null
    });
  } catch (error) {
    console.error('Verify error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/hash/:hash', async (req, res) => {
  try {
    const certificateHash = req.params.hash;

    const provider = new ethers.JsonRpcProvider(process.env.GANACHE_URL);
    const contract = new ethers.Contract(contractData.address, contractData.abi, provider);

    const [exists, studentName, courseName, issueDate, issuer] = await contract.verifyCertificate(certificateHash);

    if (!exists) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    const dbCertificate = await Certificate.findOne({ certificateHash });

    res.json({
      valid: true,
      studentName,
      courseName,
      issueDate: new Date(Number(issueDate) * 1000).toISOString(),
      issuer,
      certificateId: dbCertificate?.certificateId,
      qrCode: dbCertificate?.qrCode
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/verify-file', upload.single('certificate'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Certificate file required' });
    }

    const fileHash = '0x' + generateFileHash(req.file.buffer);

    const provider = new ethers.JsonRpcProvider(process.env.GANACHE_URL);
    const contract = new ethers.Contract(contractData.address, contractData.abi, provider);

    const dbCertificate = await Certificate.findOne({ fileHash });

    let blockchainHash = fileHash;
    if (dbCertificate && dbCertificate.blockchainHash) {
      blockchainHash = dbCertificate.blockchainHash;
    }

    const [exists, studentName, courseName, issueDate, issuer] = await contract.verifyCertificate(blockchainHash);

    if (!exists) {
      return res.json({
        valid: false,
        message: 'Certificate not found on blockchain - this file has not been certified',
        certificateHash: fileHash
      });
    }

    res.json({
      valid: true,
      certificateHash: blockchainHash,
      blockchain: {
        studentName,
        courseName,
        issueDate: new Date(Number(issueDate) * 1000).toISOString(),
        issuer
      },
      database: dbCertificate || null
    });
  } catch (error) {
    console.error('Verify-file error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
