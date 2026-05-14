# Blockchain Certificate Verification System

## Architecture

```
blockchain-certificate-verification/
├── blockchain/        → Smart contracts (Solidity + Hardhat)
├── backend/          → REST API (Node.js + Express + MongoDB)
└── frontend/         → UI (React + Tailwind + MetaMask)
```

## Prerequisites

- Node.js v18+
- MongoDB
- Ganache (for local blockchain)
- MetaMask browser extension

## Setup

### 1. Blockchain

```bash
cd blockchain
npm install
cp .env.example .env
# Edit .env with your Ganache private key and URL
npm run compile
npm run deploy
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with contract address from deploy step
npm start
```

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm start
```

## Default Admin Login

- URL: http://localhost:3000/login
- Username: admin
- Password: admin123

## Key Features

- SHA-256 certificate hashing
- Ethereum blockchain storage
- MetaMask wallet integration
- QR code generation
- Certificate verification
- Admin authentication
- Transaction history
- Dark UI dashboard
- MongoDB database
- REST API