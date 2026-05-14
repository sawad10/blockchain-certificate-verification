import React from 'react';
import { useWallet } from '../context/WalletContext';

const WalletConnect = () => {
  const { account, balance, hasMetaMask, connectWallet, connectDemoWallet, disconnectWallet, isConnected } = useWallet();

  const formatAddress = (address) => {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return (
    <div>
      {!isConnected ? (
        <div className="flex space-x-2">
          {hasMetaMask ? (
            <button
              onClick={connectWallet}
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg font-semibold transition duration-200"
            >
              Connect Wallet
            </button>
          ) : (
            <button
              onClick={connectDemoWallet}
              className="px-6 py-2 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 rounded-lg font-semibold transition duration-200"
            >
              Demo Mode (No MetaMask)
            </button>
          )}
        </div>
      ) : (
        <div className="flex items-center space-x-3">
          <div className="px-4 py-2 bg-dark-700 rounded-lg">
            <p className="text-sm text-gray-400">Balance</p>
            <p className="font-semibold">{parseFloat(balance).toFixed(4)} ETH</p>
          </div>
          <div className="px-4 py-2 bg-dark-700 rounded-lg">
            <p className="text-sm text-gray-400">Account</p>
            <p className="font-semibold">{formatAddress(account)}</p>
          </div>
          <button
            onClick={disconnectWallet}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition duration-200"
          >
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
};

export default WalletConnect;
