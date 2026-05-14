const express = require('express');
const multer = require('multer');
const QRCode = require('qrcode');
const { ethers } = require('ethers');
const Certificate = require('../models/Certificate');
const auth = require('../middleware/auth');
const { generateFileHash, generateCertificateId } = require('../utils/hash');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const contractData = require('../contract.json');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed'));
    }
  }
});

router.post('/upload', auth, upload.single('certificate'), async (req, res) => {
  try {
    const { studentName, courseName, issueDate, walletAddress } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: 'Certificate file required' });
    }

    const certificateId = generateCertificateId();
    const fileBuffer = fs.readFileSync(req.file.path);
    const certificateHash = '0x' + generateFileHash(fileBuffer);

    const provider = new ethers.JsonRpcProvider(process.env.GANACHE_URL);
    if (!process.env.PRIVATE_KEY) {
      return res.status(500).json({ error: 'Server misconfiguration: PRIVATE_KEY not set' });
    }
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    const contract = new ethers.Contract(contractData.address, contractData.abi, wallet);

    const tx = await contract.issueCertificate(
      certificateHash,
      studentName,
      courseName,
      Math.floor(new Date(issueDate).getTime() / 1000)
    );

    const receipt = await tx.wait();

    const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify?hash=${certificateHash}`;
    const qrCode = await QRCode.toDataURL(verifyUrl);

    const certificate = new Certificate({
      certificateHash,
      studentName,
      courseName,
      issueDate: new Date(issueDate),
      certificateId,
      documentPath: req.file.path,
      qrCode,
      transactionHash: receipt.hash,
      blockchainHash: certificateHash,
      fileHash: certificateHash,
      issuerAddress: walletAddress,
      verified: true
    });

    await certificate.save();

    res.json({
      success: true,
      certificate,
      transactionHash: receipt.hash
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/list', auth, async (req, res) => {
  try {
    const certificates = await Certificate.find().sort({ createdAt: -1 });
    res.json(certificates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }
    res.json(certificate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
