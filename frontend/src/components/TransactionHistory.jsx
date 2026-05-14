import React, { useState, useEffect } from 'react';
import { certificateAPI } from '../utils/api';
import { toast } from 'react-toastify';

const TransactionHistory = ({ refresh }) => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCertificates();
  }, [refresh]);

  const fetchCertificates = async () => {
    try {
      const response = await certificateAPI.list();
      setCertificates(response.data);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to fetch certificates');
    } finally {
      setLoading(false);
    }
  };

  const formatHash = (hash) => {
    return `${hash.substring(0, 10)}...${hash.substring(hash.length - 8)}`;
  };

  return (
    <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
      <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
        Certificate History
      </h2>

      {loading ? (
        <div className="text-center py-8 text-gray-400">Loading...</div>
      ) : certificates.length === 0 ? (
        <div className="text-center py-8 text-gray-400">No certificates found</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-600">
                <th className="text-left py-3 px-4">Certificate ID</th>
                <th className="text-left py-3 px-4">Student Name</th>
                <th className="text-left py-3 px-4">Course</th>
                <th className="text-left py-3 px-4">Issue Date</th>
                <th className="text-left py-3 px-4">Hash</th>
                <th className="text-left py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {certificates.map((cert) => (
                <tr key={cert._id} className="border-b border-dark-700 hover:bg-dark-700/50 transition">
                  <td className="py-3 px-4 font-mono text-sm">{cert.certificateId}</td>
                  <td className="py-3 px-4">{cert.studentName}</td>
                  <td className="py-3 px-4">{cert.courseName}</td>
                  <td className="py-3 px-4">{new Date(cert.issueDate).toLocaleDateString()}</td>
                  <td className="py-3 px-4 font-mono text-sm text-blue-400">{formatHash(cert.certificateHash)}</td>
                  <td className="py-3 px-4">
                    {cert.verified ? (
                      <span className="px-3 py-1 bg-green-900/30 text-green-400 rounded-full text-xs font-semibold">
                        Verified
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-yellow-900/30 text-yellow-400 rounded-full text-xs font-semibold">
                        Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
