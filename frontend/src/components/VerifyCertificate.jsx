import React, { useState } from 'react';
import { verifyAPI } from '../utils/api';
import { toast } from 'react-toastify';

const VerifyCertificate = () => {
  const [certificateHash, setCertificateHash] = useState('');
  const [file, setFile] = useState(null);
  const [mode, setMode] = useState('hash');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleHashVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await verifyAPI.verify(certificateHash);
      setResult(response.data);

      if (response.data.valid) {
        toast.success('Certificate is valid!');
      } else {
        toast.error('Certificate not found');
      }
    } catch (error) {
      console.error('Verification error:', error);
      toast.error('Failed to verify certificate');
    } finally {
      setLoading(false);
    }
  };

  const handleFileVerify = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a certificate file');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const data = new FormData();
      data.append('certificate', file);

      const response = await verifyAPI.verifyFile(data);
      setResult(response.data);

      if (response.data.valid) {
        toast.success('Certificate is valid!');
      } else {
        toast.error('Certificate not found');
      }
    } catch (error) {
      console.error('Verification error:', error);
      toast.error('Failed to verify certificate');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
      <div className="flex mb-6">
        <button
          onClick={() => setMode('hash')}
          className={`px-4 py-2 rounded-l-lg font-semibold transition ${mode === 'hash' ? 'bg-blue-600 text-white' : 'bg-dark-700 text-gray-400'}`}
        >
          By Hash
        </button>
        <button
          onClick={() => setMode('file')}
          className={`px-4 py-2 rounded-r-lg font-semibold transition ${mode === 'file' ? 'bg-blue-600 text-white' : 'bg-dark-700 text-gray-400'}`}
        >
          By File
        </button>
      </div>

      {mode === 'hash' ? (
        <form onSubmit={handleHashVerify} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Certificate Hash</label>
            <input
              type="text"
              value={certificateHash}
              onChange={(e) => setCertificateHash(e.target.value)}
              required
              className="w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-blue-500"
              placeholder="Enter certificate hash (0x...)"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 rounded-lg font-semibold transition duration-200 disabled:opacity-50"
          >
            {loading ? 'Verifying...' : 'Verify Certificate'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleFileVerify} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Upload Certificate File</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              accept=".pdf,image/*"
              required
              className="w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700"
            />
            <p className="text-xs text-gray-500 mt-1">Upload the original certificate file to verify its authenticity</p>
          </div>
          <button
            type="submit"
            disabled={loading || !file}
            className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 rounded-lg font-semibold transition duration-200 disabled:opacity-50"
          >
            {loading ? 'Verifying...' : 'Verify File'}
          </button>
        </form>
      )}

      {result && (
        <div className={`mt-6 p-4 rounded-lg ${result.valid ? 'bg-green-900/30 border border-green-500' : 'bg-red-900/30 border border-red-500'}`}>
          <h3 className={`text-lg font-semibold mb-3 ${result.valid ? 'text-green-400' : 'text-red-400'}`}>
            {result.valid ? '✓ Valid Certificate' : '✗ Invalid Certificate'}
          </h3>

          {result.valid && result.blockchain && (
            <div className="space-y-2 text-sm">
              <p><span className="text-gray-400">Student Name:</span> {result.blockchain.studentName}</p>
              <p><span className="text-gray-400">Course Name:</span> {result.blockchain.courseName}</p>
              <p><span className="text-gray-400">Issue Date:</span> {new Date(result.blockchain.issueDate).toLocaleDateString()}</p>
              <p><span className="text-gray-400">Issuer:</span> {result.blockchain.issuer}</p>
              {result.database && (
                <p><span className="text-gray-400">Certificate ID:</span> {result.database.certificateId}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VerifyCertificate;
