import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const QRScanner = () => {
  const [manualHash, setManualHash] = useState('');
  const navigate = useNavigate();

  const handleManualVerify = () => {
    if (manualHash.trim()) {
      navigate(`/verify?hash=${manualHash}`);
    } else {
      toast.error('Please enter a certificate hash');
    }
  };

  return (
    <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
      <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
        Quick Verify
      </h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Enter Certificate Hash</label>
          <input
            type="text"
            value={manualHash}
            onChange={(e) => setManualHash(e.target.value)}
            className="w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-blue-500"
            placeholder="0x..."
          />
        </div>

        <button
          onClick={handleManualVerify}
          className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-lg font-semibold transition duration-200"
        >
          Verify Now
        </button>
      </div>
    </div>
  );
};

export default QRScanner;
