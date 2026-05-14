const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  certificateHash: {
    type: String,
    required: true,
    unique: true
  },
  studentName: {
    type: String,
    required: true
  },
  courseName: {
    type: String,
    required: true
  },
  issueDate: {
    type: Date,
    required: true
  },
  certificateId: {
    type: String,
    required: true,
    unique: true
  },
  documentPath: {
    type: String,
    required: true
  },
  qrCode: {
    type: String
  },
  transactionHash: {
    type: String
  },
  blockchainHash: {
    type: String
  },
  fileHash: {
    type: String
  },
  issuerAddress: {
    type: String
  },
  verified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Certificate', certificateSchema);
