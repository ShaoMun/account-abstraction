# ERC-4337 Account Abstraction Sample

A complete implementation of ERC-4337 Account Abstraction on Mantle Sepolia testnet with Google OAuth authentication.

## ✨ Features

- **Google OAuth Login** - Seamless authentication with NextAuth.js
- **ERC-4337 Smart Accounts** - Full account abstraction implementation
- **Mantle Sepolia Integration** - Deployed on Mantle testnet
- **Send & Receive MNT** - Transfer tokens using smart accounts
- **Modern UI** - Built with Next.js and Tailwind CSS
- **Production-Ready** - Complete smart contracts and deployment scripts

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Google Cloud account (for OAuth)
- Basic understanding of Ethereum

### Installation

```bash
# Install dependencies
npm install

# Setup environment
cp .env.local.example .env.local
```

### Configure Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 credentials
3. Add redirect URI: `http://localhost:3000/api/auth/callback/google`
4. Copy Client ID and Secret to `.env.local`

### Configure Environment

Update `.env.local`:

```env
# Google OAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# Mantle Sepolia
MANTLE_RPC_URL=https://rpc.sepolia.mantle.xyz
MANTLE_CHAIN_ID=5003

# Deployment
DEPLOYER_PRIVATE_KEY=your-private-key
NEXT_PUBLIC_FACTORY_ADDRESS=your-factory-address
```

### Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## 📁 Project Structure

```
account-abstraction/
├── contracts/              # Smart contracts
│   ├── SimpleAccount.sol           # ERC-4337 account
│   └── SimpleAccountFactory.sol    # Account factory
├── scripts/                # Deployment scripts
│   ├── deploy-simple.cjs           # Deploy contracts
│   └── utils.js                    # Wallet generation
├── components/             # React components
│   ├── LoginButton.tsx             # OAuth login
│   ├── AccountInfo.tsx             # Account display
│   └── SendTransaction.tsx         # Send MNT form
├── lib/                    # Utilities
│   ├── mantle.ts                   # Chain config
│   └── smartAccount.ts             # Account logic
├── pages/                  # Next.js pages
│   ├── api/                        # API routes
│   │   ├── auth/[...nextauth].ts   # NextAuth
│   │   ├── account/                # Account APIs
│   │   └── transactions/           # Transaction APIs
│   └── index.tsx                   # Main page
└── deployments/            # Deployment info
    └── mantle-sepolia.json         # Contract addresses
```

## 🔧 Smart Contracts

### SimpleAccount

Core ERC-4337 smart account implementing:
- `validateUserOp()` - UserOperation validation
- `execute()` - Single transaction execution
- `executeBatch()` - Batch transaction execution
- `changeOwner()` - Account ownership management

### SimpleAccountFactory

Factory contract for:
- `createAccount()` - Deploy new smart accounts
- `getAccount()` - Query existing accounts
- `getAddress()` - Predict counterfactual addresses

## 📚 Deployed Contracts (Mantle Sepolia)

| Contract | Address |
|----------|---------|
| EntryPoint | `0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789` |
| SimpleAccount | `0x7325dA409a5B9968C7beBF84d80311E0E263EE77` |
| SimpleAccountFactory | `0x7c4d0215d5DffDab6c439075B48a1636754c8b26` |

## 🚢 Deployment

### 1. Generate Deployment Wallet

```bash
node scripts/utils.js
```

### 2. Fund Wallet

Get testnet MNT from https://faucet.sepolia.mantle.xyz/

### 3. Deploy Contracts

```bash
# Compile contracts
npx solcjs contracts/*.sol --bin --abi -o artifacts

# Deploy to Mantle Sepolia
node scripts/deploy-simple.cjs
```

### 4. Update Environment

Add factory address to `.env.local`:

```env
NEXT_PUBLIC_FACTORY_ADDRESS=0x...
```

## 🔐 Security Notes

⚠️ **Important for Production:**

1. **Private Keys** - Never commit `.env.local` to git
2. **Session Keys** - Implement secure server-side storage
3. **Contract Audits** - Audit contracts before mainnet deployment
4. **Rate Limiting** - Add rate limiting to API endpoints
5. **CSP Headers** - Configure Content Security Policy

## 🎯 Usage Examples

### Create Smart Account

```typescript
// Automatic on Google OAuth login
const response = await fetch('/api/account/create', {
  method: 'POST',
  body: JSON.stringify({ ownerAddress: user.email })
});
const { accountAddress } = await response.json();
```

### Send Transaction

```typescript
const response = await fetch('/api/transactions/send', {
  method: 'POST',
  body: JSON.stringify({
    from: accountAddress,
    to: recipientAddress,
    amount: "1000000000000000000" // 1 MNT in wei
  })
});
```

### Get Balance

```typescript
const response = await fetch(`/api/account/balance?address=${accountAddress}`);
const { balance } = await response.json();
```

## 🔗 Resources

- [ERC-4337 Specification](https://eips.ethereum.org/EIPS/eip-4337)
- [Mantle Documentation](https://docs.mantle.xyz/)
- [NextAuth.js](https://next-auth.js.org/)
- [Account Abstraction SDK](https://github.com/eth-infinitism/account-abstraction)

## 🛠️ Development

```bash
# Development
npm run dev

# Build
npm run build

# Start production
npm start

# Lint
npm run lint
```

## 📝 License

MIT License - Free to use for learning and development.

## 🤝 Contributing

Contributions welcome! Feel free to:
- Report issues
- Suggest features
- Submit pull requests

## ⚠️ Disclaimer

This is a sample implementation for educational purposes. For production use:
- Conduct professional security audits
- Implement proper key management
- Add comprehensive testing
- Use a paymaster for gas sponsorship
- Deploy on audited contracts

---

**Built with ❤️ for the Ethereum community**

Deployed on Mantle Sepolia Testnet (Chain ID: 5003)
