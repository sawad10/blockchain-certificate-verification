import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { verifyAPI } from '../utils/api';
import { toast } from 'react-toastify';

const Verify = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [certificateHash, setCertificateHash] = useState('');
  const [file, setFile] = useState(null);
  const [mode, setMode] = useState('file');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const hashFromUrl = searchParams.get('hash');
    if (hashFromUrl) {
      setMode('hash');
      setCertificateHash(hashFromUrl);
      verifyFromHash(hashFromUrl);
    }
  }, [searchParams]);

  const verifyFromHash = async (hash) => {
    setLoading(true);
    try {
      const response = await verifyAPI.getByHash(hash);
      setResult({ valid: true, data: response.data });
      toast.success('Certificate verified successfully!');
    } catch (error) {
      setResult({ valid: false });
      toast.error('Certificate not found');
    } finally {
      setLoading(false);
    }
  };

  const handleHashVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const response = await verifyAPI.getByHash(certificateHash);
      setResult({ valid: true, data: response.data });
      toast.success('Certificate verified successfully!');
    } catch (error) {
      setResult({ valid: false });
      toast.error('Certificate not found');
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
      if (response.data.valid) {
        setResult({ valid: true, data: response.data.blockchain, hash: response.data.certificateHash });
        toast.success('Certificate verified successfully!');
      } else {
        setResult({ valid: false, hash: response.data.certificateHash });
        toast.error('Certificate not found');
      }
    } catch (error) {
      console.error('Verification error:', error);
      setResult({ valid: false });
      toast.error('Failed to verify certificate');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900">
      <nav className="bg-dark-800 border-b border-dark-600 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">C</span>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
              Certificate Verification
            </h1>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
          >
            Admin Login
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4">Verify Certificate</h1>
          <p className="text-xl text-gray-400">
            Upload your certificate file or enter a hash to verify authenticity
          </p>
        </div>

        <div className="flex justify-center mb-8">
          <div className="bg-dark-800 rounded-lg p-1 border border-dark-600 inline-flex">
            <button
              onClick={() => setMode('file')}
              className={`px-6 py-3 rounded-lg font-semibold transition ${mode === 'file' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Upload File
            </button>
            <button
              onClick={() => setMode('hash')}
              className={`px-6 py-3 rounded-lg font-semibold transition ${mode === 'hash' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Enter Hash
            </button>
          </div>
        </div>

        {mode === 'file' ? (
          <div className="bg-dark-800 rounded-2xl p-8 border border-dark-600 mb-8">
            <form onSubmit={handleFileVerify} className="space-y-6">
              <div className="text-center">
                <div className="border-2 border-dashed border-dark-600 rounded-xl p-12 text-center hover:border-blue-500 transition cursor-pointer" onClick={() => document.getElementById('fileInput').click()}>
                  <svg className="w-16 h-16 mx-auto text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-gray-400 mb-2">{file ? file.name : 'Click to upload certificate file'}</p>
                  <p className="text-sm text-gray-600">PDF or Image (max 5MB)</p>
                </div>
                <input id="fileInput" type="file" onChange={(e) => setFile(e.target.files[0])} accept=".pdf,image/*" required className="hidden" />
              </div>
              <button
                type="submit"
                disabled={loading || !file}
                className="w-full px-6 py-4 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 rounded-lg font-semibold text-lg transition duration-200 disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify Certificate'}
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-dark-800 rounded-2xl p-8 border border-dark-600 mb-8">
            <form onSubmit={handleHashVerify} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Certificate Hash</label>
                <input
                  type="text"
                  value={certificateHash}
                  onChange={(e) => setCertificateHash(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-blue-500 font-mono text-sm"
                  placeholder="0x..."
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full px-6 py-4 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 rounded-lg font-semibold text-lg transition duration-200 disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify Certificate'}
              </button>
            </form>
          </div>
        )}

        {result && (
          <div className={`bg-dark-800 rounded-2xl p-8 border-2 ${result.valid ? 'border-green-500' : 'border-red-500'}`}>
            {result.valid ? (
              <div>
                <div className="flex items-center justify-center mb-6">
                  <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center">
                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>

                <h2 className="text-3xl font-bold text-center text-green-400 mb-8">
                  ✓ Valid Certificate
                </h2>

                <div className="space-y-4">
                  <div className="bg-dark-700 rounded-lg p-4">
                    <p className="text-sm text-gray-400 mb-1">Student Name</p>
                    <p className="text-xl font-semibold">{result.data.studentName}</p>
                  </div>

                  <div className="bg-dark-700 rounded-lg p-4">
                    <p className="text-sm text-gray-400 mb-1">Course Name</p>
                    <p className="text-xl font-semibold">{result.data.courseName}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-dark-700 rounded-lg p-4">
                      <p className="text-sm text-gray-400 mb-1">Issue Date</p>
                      <p className="font-semibold">{new Date(result.data.issueDate).toLocaleDateString()}</p>
                    </div>

                    {result.data.certificateId && (
                      <div className="bg-dark-700 rounded-lg p-4">
                        <p className="text-sm text-gray-400 mb-1">Certificate ID</p>
                        <p className="font-semibold font-mono text-sm">{result.data.certificateId}</p>
                      </div>
                    )}
                  </div>

                  <div className="bg-dark-700 rounded-lg p-4">
                    <p className="text-sm text-gray-400 mb-1">Issuer Address</p>
                    <p className="font-mono text-sm break-all text-blue-400">{result.data.issuer}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-center mb-6">
                  <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center">
                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                </div>

                <h2 className="text-3xl font-bold text-center text-red-400 mb-4">
                  ✗ Certificate Not Found
                </h2>
                <p className="text-center text-gray-400">
                  This certificate does not exist on the blockchain or has been tampered with.
                </p>
              </div>
            )}
          </div>
        )}

        <div className="mt-12 text-center">
          <div className="inline-block bg-dark-800 rounded-lg p-6 border border-dark-600">
            <h3 className="font-semibold mb-2">How it works?</h3>
            <p className="text-sm text-gray-400 max-w-2xl">
              Each certificate file is hashed using SHA-256 and its fingerprint is stored on the Ethereum blockchain.
              Upload any certificate file to verify its authenticity — if the file has been altered even slightly,
              the hash won't match and the certificate will be flagged as invalid.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Verify;
