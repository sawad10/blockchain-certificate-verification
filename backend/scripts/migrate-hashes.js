require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { generateFileHash } = require('../utils/hash');

let mongoServer;

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.log('MongoDB not available, starting in-memory MongoDB...');
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    console.log('In-memory MongoDB started');
  }

  const Certificate = mongoose.model('Certificate', new mongoose.Schema({
    certificateHash: String,
    studentName: String,
    courseName: String,
    issueDate: Date,
    certificateId: String,
    documentPath: String,
    qrCode: String,
    transactionHash: String,
    blockchainHash: String,
    fileHash: String,
    issuerAddress: String,
    verified: Boolean,
  }, { timestamps: true }));

  const certs = await Certificate.find({ fileHash: { $exists: false } });
  console.log(`Found ${certs.length} certificates without fileHash`);

  for (const cert of certs) {
    try {
      if (!cert.documentPath || !fs.existsSync(cert.documentPath)) {
        console.log(`  Skipping ${cert.certificateId}: file not found at ${cert.documentPath}`);
        continue;
      }

      const fileBuffer = fs.readFileSync(cert.documentPath);
      const fileHash = '0x' + generateFileHash(fileBuffer);

      await Certificate.updateOne(
        { _id: cert._id },
        { $set: { fileHash } }
      );
      console.log(`  Updated ${cert.certificateId}: fileHash = ${fileHash.substring(0, 20)}...`);
    } catch (err) {
      console.error(`  Error processing ${cert.certificateId}: ${err.message}`);
    }
  }

  console.log('Migration complete');
  process.exit(0);
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
