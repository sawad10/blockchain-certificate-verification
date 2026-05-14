import React, { createContext, useState, useEffect, useContext } from 'react';
import { ethers } from 'ethers';
import { toast } from 'react-toastify';

const HARDHAT_CHAIN_ID = '0x7a69';
const HARDHAT_CHAIN_ID_DEC = 31337;
const DEMO_ADDRESS = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const DEMO_BALANCE = '10000';

const WalletContext = createContext();

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
};

export const WalletProvider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [balance, setBalance] = useState(null);
  const [hasMetaMask, setHasMetaMask] = useState(false);

  useEffect(() => {
    setHasMetaMask(!!window.ethereum);

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      setAccount(null);
      toast.info('Please connect to MetaMask');
    } else {
      setAccount(accounts[0]);
      getBalance(accounts[0]);
    }
  };

  const handleChainChanged = () => {
    window.location.reload();
  };

  const switchToHardhatNetwork = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: HARDHAT_CHAIN_ID }],
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: HARDHAT_CHAIN_ID,
              chainName: 'Hardhat Local',
              nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
              rpcUrls: ['http://127.0.0.1:8545'],
            }],
          });
        } catch (addError) {
          throw new Error('Could not add Hardhat network to MetaMask');
        }
      } else {
        throw new Error('Please switch to Hardhat Local network in MetaMask');
      }
    }
  };

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        toast.error('MetaMask not installed');
        return;
      }

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      const currentChainId = Number(network.chainId);

      if (currentChainId !== HARDHAT_CHAIN_ID_DEC) {
        toast.info('Switching to Hardhat Local network...');
        await switchToHardhatNetwork();
        const newNetwork = await provider.getNetwork();
        setChainId(newNetwork.chainId.toString());
      } else {
        setChainId(currentChainId.toString());
      }

      setProvider(provider);
      setAccount(accounts[0]);

      await getBalance(accounts[0]);
      toast.success('Wallet connected successfully');
    } catch (error) {
      console.error('Wallet connection error:', error);
      toast.error(error.message || 'Failed to connect wallet');
    }
  };

  const connectDemoWallet = () => {
    setAccount(DEMO_ADDRESS);
    setChainId(HARDHAT_CHAIN_ID_DEC.toString());
    setBalance(DEMO_BALANCE);
    toast.success('Demo wallet activated');
  };

  const getBalance = async (address) => {
    try {
      if (!window.ethereum) return;

      const provider = new ethers.BrowserProvider(window.ethereum);
      const balance = await provider.getBalance(address);
      setBalance(ethers.formatEther(balance));
    } catch (error) {
      console.error('Balance fetch error:', error);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setProvider(null);
    setChainId(null);
    setBalance(null);
    toast.info('Wallet disconnected');
  };

  return (
    <WalletContext.Provider
      value={{
        account,
        provider,
        chainId,
        balance,
        hasMetaMask,
        connectWallet,
        connectDemoWallet,
        disconnectWallet,
        isConnected: !!account,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};
