import React, { useState } from 'react';
import { certificateAPI } from '../utils/api';
import { useWallet } from '../context/WalletContext';
import { toast } from 'react-toastify';

const UploadCertificate = ({ onUploadSuccess }) => {
  const { account, isConnected } = useWallet();
  const [formData, setFormData] = useState({
    studentName: '',
    courseName: '',
    issueDate: '',
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadedCert, setUploadedCert] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!file) {
      toast.error('Please select a certificate file');
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      data.append('certificate', file);
      data.append('studentName', formData.studentName);
      data.append('courseName', formData.courseName);
      data.append('issueDate', formData.issueDate);
      data.append('walletAddress', account);

      const response = await certificateAPI.upload(data);
      
      toast.success('Certificate uploaded and stored on blockchain!');
      setUploadedCert(response.data.certificate);
      
      setFormData({
        studentName: '',
        courseName: '',
        issueDate: '',
      });
      setFile(null);
      
      if (onUploadSuccess) onUploadSuccess();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.response?.data?.error || 'Failed to upload certificate');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
      <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
        Upload Certificate
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Student Name</label>
          <input
            type="text"
            name="studentName"
            value={formData.studentName}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-blue-500"
            placeholder="Enter student name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Course Name</label>
          <input
            type="text"
            name="courseName"
            value={formData.courseName}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-blue-500"
            placeholder="Enter course name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Issue Date</label>
          <input
            type="date"
            name="issueDate"
            value={formData.issueDate}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Certificate File (PDF/Image)</label>
          <input
            type="file"
            onChange={handleFileChange}
            accept=".pdf,image/*"
            required
            className="w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !isConnected}
          className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg font-semibold transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Uploading...' : 'Upload & Issue Certificate'}
        </button>
      </form>

      {uploadedCert && (
        <div className="mt-6 p-4 bg-dark-700 rounded-lg">
          <h3 className="text-lg font-semibold mb-3 text-green-400">✓ Certificate Issued Successfully!</h3>
          <div className="space-y-2 text-sm">
            <p><span className="text-gray-400">Certificate ID:</span> {uploadedCert.certificateId}</p>
            <p>
              <span className="text-gray-400">Blockchain Hash:</span>
              <span 
                className="text-blue-400 font-mono ml-1 cursor-pointer hover:text-blue-300"
                onClick={() => { navigator.clipboard.writeText(uploadedCert.blockchainHash); toast.success('Hash copied!'); }}
                title="Click to copy"
              >
                {uploadedCert.blockchainHash?.substring(0, 18)}...{uploadedCert.blockchainHash?.substring(62)}
                <span className="text-xs ml-1 text-gray-500">📋</span>
              </span>
            </p>
          </div>
          {uploadedCert.qrCode && (
            <div className="mt-4 flex justify-center">
              <div className="bg-white p-3 rounded-lg">
                <img src={uploadedCert.qrCode} alt="QR Code" className="w-32 h-32" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UploadCertificate;
