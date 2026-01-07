# ERC-4337 Account Abstraction - Sample Implementation Guide

This guide explains how this sample application implements ERC-4337 Account Abstraction with Google OAuth on Mantle Sepolia.

## 🏗️ Architecture Overview

```
┌─────────────┐      ┌──────────────┐      ┌─────────────────┐
│   User      │─────▶│  Google OAuth │─────▶│  Smart Account  │
│ (Browser)   │      │   (NextAuth)  │      │   (ERC-4337)    │
└─────────────┘      └──────────────┘      └─────────────────┘
                                                           │
                                                           ▼
                                                  ┌─────────────────┐
                                                  │  Mantle Sepolia │
                                                  │   (Blockchain)  │
                                                  └─────────────────┘
```

## 📂 Key Components

### 1. Smart Contracts (`contracts/`)

**SimpleAccount.sol**
- Implements ERC-4337 `IAccount` interface
- Validates UserOperations from EntryPoint
- Executes single and batch transactions
- Manages account ownership

**SimpleAccountFactory.sol**
- Deploys new smart accounts using CREATE2
- Predicts counterfactual addresses
- Maps owners to their accounts

### 2. Frontend (`pages/` & `components/`)

**Authentication Flow:**
```
pages/index.tsx
  ↓
components/LoginButton.tsx
  ↓
pages/api/auth/[...nextauth].ts
  ↓
Google OAuth Provider
  ↓
User session created
```

**Account Creation Flow:**
```
User signs in with Google
  ↓
pages/api/account/create.ts
  ↓
Generates deterministic address from email
  ↓
Returns smart account address
```

**Transaction Flow:**
```
User initiates send
  ↓
components/SendTransaction.tsx
  ↓
pages/api/transactions/send.ts
  ↓
Validates balance & address
  ↓
Sends transaction via deployment wallet
  ↓
Returns transaction hash
```

### 3. Utilities (`lib/`)

**mantle.ts**
- Chain configuration for Mantle Sepolia
- Contract ABIs
- Helper functions

**smartAccount.ts**
- Account management logic
- UserOperation creation
- Signature handling

## 🔐 Key Concepts

### ERC-4337 Account Abstraction

Traditional EOAs vs Smart Accounts:

```
EOA (Externally Owned Account):
  - Private key → Address
  - Simple signature validation
  - Limited functionality

Smart Account (ERC-4337):
  - Arbitrary logic
  - Social recovery
  - Batch transactions
  - Gas sponsorship
  - No private key needed
```

### UserOperation Structure

```javascript
{
  sender: "0x...",           // Smart account address
  nonce: "0x00",             // Account nonce
  initCode: "0x...",         // Account creation code (if new)
  callData: "0x...",         // Execution call data
  callGasLimit: "0x...",     // Gas for execution
  verificationGasLimit: "0x...", // Gas for validation
  preVerificationGas: "0x...", // Gas overhead
  maxFeePerGas: "0x...",     // EIP-1559 max fee
  maxPriorityFeePerGas: "0x...", // EIP-1559 priority fee
  paymaster: "0x...",        // Paymaster address (optional)
  paymasterData: "0x...",    // Paymaster data
  signature: "0x..."         // User's signature
}
```

### Deterministic Address Generation

```javascript
// From user's email
const email = "user@example.com";
const emailHash = keccak256(toUtf8Bytes(email));

// Take last 20 bytes for address
const accountAddress = "0x" + emailHash.slice(-40);

// Same email always generates same address
```

## 🚀 Deployment Process

### Step 1: Generate Wallet

```bash
node scripts/utils.js
```

Creates deployment wallet with private key saved to `deployments/wallet.json`.

### Step 2: Compile Contracts

```bash
npx solcjs contracts/*.sol --bin --abi -o artifacts
```

Generates bytecode and ABI for deployment.

### Step 3: Deploy to Mantle Sepolia

```bash
node scripts/deploy-simple.cjs
```

1. Deploys SimpleAccount
2. Deploys SimpleAccountFactory
3. Saves deployment info

### Step 4: Configure Environment

```env
DEPLOYER_PRIVATE_KEY=0x...
NEXT_PUBLIC_FACTORY_ADDRESS=0x...
```

## 🔧 Customization Guide

### Add Your Own OAuth Provider

Edit `pages/api/auth/[...nextauth].ts`:

```typescript
import GithubProvider from "next-auth/providers/github";

export default NextAuth({
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
  ],
});
```

### Change Blockchain Network

Edit `lib/mantle.ts`:

```typescript
export const MANTLE_SEPOLIA = {
  chainId: 1, // Ethereum mainnet
  rpcUrl: "https://eth.llamarpc.com",
  // ...
};
```

### Add Paymaster for Gasless Transactions

```typescript
// In smartAccount.ts
const userOp = {
  // ... other fields
  paymaster: PAYMASTER_ADDRESS,
  paymasterData: "0x...",
};
```

### Implement Batch Transactions

```typescript
const calls = [
  { target: "0x...", value: 0, data: "0x..." },
  { target: "0x...", value: 0, data: "0x..." },
];

await accountContract.executeBatch(
  calls.map(c => c.target),
  calls.map(c => c.value),
  calls.map(c => c.data)
);
```

## 📊 Gas Optimization

### Current Gas Usage

- SimpleAccount deployment: ~2.5M gas
- Factory deployment: ~1.8M gas
- Simple transfer: ~21K gas (on L1)

### Optimization Tips

1. **Use calldata instead of memory** where possible
2. **Batch operations** to save on overhead
3. **Implement replay protection** efficiently
4. **Use libraries** for common code

## 🧪 Testing

### Test Account Creation

```bash
curl -X POST http://localhost:3000/api/account/create \
  -H "Content-Type: application/json" \
  -d '{"ownerAddress": "test@example.com"}'
```

### Test Balance Query

```bash
curl "http://localhost:3000/api/account/balance?address=0x..."
```

### Test Transaction Send

```bash
curl -X POST http://localhost:3000/api/transactions/send \
  -H "Content-Type: application/json" \
  -d '{
    "from": "0x...",
    "to": "0x...",
    "amount": "1000000000000000000"
  }'
```

## 🔍 Troubleshooting

### Common Issues

**"Insufficient balance"**
- Ensure account has MNT from faucet
- Check correct network (Mantle Sepolia)

**"Invalid signature"**
- Verify signature format
- Check message hash construction

**"Gas too low"**
- Increase gas limit for Mantle L2
- Use provider estimateGas()

**"Transaction failed"**
- Check recipient address format
- Verify sufficient balance
- Ensure proper gas settings

## 📚 Further Reading

- [ERC-4337 Specification](https://eips.ethereum.org/EIPS/eip-4337)
- [Account Abstraction Implementation Guide](https://alchemy.com/blog/account-abstraction-erc-4337)
- [Mantle Documentation](https://docs.mantle.xyz/)
- [NextAuth.js Guide](https://next-auth.js.org/getting-started/introduction)

## 🎓 Learning Path

1. **Beginner**: Understand EOAs and smart contracts
2. **Intermediate**: Learn ERC-4337 and UserOperations
3. **Advanced**: Implement paymasters and bundlers
4. **Expert**: Build production-ready AA systems

## 💡 Best Practices

1. **Security First**
   - Audit all contracts
   - Use tested libraries
   - Implement access controls

2. **User Experience**
   - Clear error messages
   - Transaction status updates
   - Gas estimation display

3. **Scalability**
   - Efficient batch operations
   - Gas optimization
   - Caching strategies

4. **Maintainability**
   - Clear code structure
   - Comprehensive comments
   - Documentation

---

**Happy Building! 🚀**

This sample provides a foundation. Extend it, improve it, and build amazing things with Account Abstraction!
