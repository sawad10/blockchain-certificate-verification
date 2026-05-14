import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import UploadCertificate from '../components/UploadCertificate';
import VerifyCertificate from '../components/VerifyCertificate';
import TransactionHistory from '../components/TransactionHistory';
import QRScanner from '../components/QRScanner';

const Dashboard = () => {
  const [refreshHistory, setRefreshHistory] = useState(0);

  const handleUploadSuccess = () => {
    setRefreshHistory(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-gray-400">Manage and verify certificates on blockchain</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <UploadCertificate onUploadSuccess={handleUploadSuccess} />
          <VerifyCertificate />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-1">
            <QRScanner />
          </div>
          <div className="lg:col-span-2">
            <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
              <h3 className="text-xl font-bold mb-4">Statistics</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-dark-700 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-blue-400">{refreshHistory}</p>
                  <p className="text-sm text-gray-400 mt-1">Issued</p>
                </div>
                <div className="bg-dark-700 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-green-400">100%</p>
                  <p className="text-sm text-gray-400 mt-1">Verified</p>
                </div>
                <div className="bg-dark-700 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-purple-400">Active</p>
                  <p className="text-sm text-gray-400 mt-1">Status</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <TransactionHistory refresh={refreshHistory} />
      </div>
    </div>
  );
};

export default Dashboard;
