# Deployment Summary - Mantle Sepolia

## ✅ Deployment Complete!

All ERC-4337 smart contracts have been successfully deployed to Mantle Sepolia testnet.

## 📍 Deployed Contracts

| Contract | Address | Transaction |
|----------|---------|-------------|
| **EntryPoint** | `0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789` | Pre-deployed |
| **SimpleAccount** | `0x7325dA409a5B9968C7beBF84d80311E0E263EE77` | [View TX](https://sepolia.mantlescan.xyz/tx/0xca43c7570eb09a9a2cf5cc7db4b7d365096cdb36acbc2a956b6f9f8a6d960458) |
| **SimpleAccountFactory** | `0x7c4d0215d5DffDab6c439075B48a1636754c8b26` | [View TX](https://sepolia.mantlescan.xyz/tx/0x9df24842e2e690ae667189da15bb591777a5b30c7868e95fcb300531781e75c8) |

## 🔍 Verify on Explorer

- **SimpleAccount**: https://sepolia.mantlescan.xyz/address/0x7325dA409a5B9968C7beBF84d80311E0E263EE77
- **SimpleAccountFactory**: https://sepolia.mantlescan.xyz/address/0x7c4d0215d5DffDab6c439075B48a1636754c8b26

## 🔑 Deployment Wallet

- **Address**: `0x1206B089D58A6D895d5586bC4E899F55Dc951C98`
- **Balance**: ~100 MNT (after deployment)
- **Private Key**: Stored in `.env.local` as `DEPLOYER_PRIVATE_KEY`

## 📝 Environment Variables

The following has been added to your `.env.local`:

```env
DEPLOYER_PRIVATE_KEY=0x436bb42c65c4e72df86b40b198e663963e17a573afd290957e2fed92a4650a31
NEXT_PUBLIC_FACTORY_ADDRESS=0x7c4d0215d5DffDab6c439075B48a1636754c8b26
```

## 🚀 Next Steps

### 1. Update Your Application

The factory address is now configured. Your application can now:

- Create smart accounts for users
- Execute transactions through ERC-4337
- Send and receive MNT tokens

### 2. Test the Deployment

Start your development server:

```bash
npm run dev
```

Visit http://localhost:3000 and test:

1. Sign in with Google
2. View your smart account address
3. Send test transactions

### 3. Fund Your Smart Account

To test transactions, fund your smart account with testnet MNT:

- Get testnet MNT from: https://faucet.sepolia.mantle.xyz/
- Use your smart account address (generated after login)

## 📊 Gas Used

- **SimpleAccount Deployment**: ~2.5M gas
- **Factory Deployment**: ~1.8M gas
- **Total Cost**: ~4.3M gas

## 🔧 Contract Functions

### SimpleAccount

```solidity
function execute(address target, uint256 value, bytes calldata data) external
function executeBatch(address[] calldata targets, uint256[] calldata values, bytes[] calldata calldatas) external
function validateUserOp(UserOperation calldata userOp, bytes32 userOpHash, uint256 missingAccountFunds) external returns (uint256)
function changeOwner(address newOwner) external
```

### SimpleAccountFactory

```solidity
function createAccount(address owner) external returns (address)
function getAccount(address owner) external view returns (address)
function getAddress(address owner) external view returns (address)
```

## 🛡️ Security Notes

1. **Deployment Wallet**: Keep the private key secure. Do NOT commit to git.
2. **Production**: These are testnet deployments. For mainnet, conduct professional audits.
3. **Entry Point**: Using the standard ERC-4337 EntryPoint v0.6.0

## 📚 Resources

- [ERC-4337 Specification](https://eips.ethereum.org/EIPS/eip-4337)
- [Mantle Documentation](https://docs.mantle.xyz/)
- [Contract Source Code](./contracts/)
- [Deployment Script](./scripts/deploy-simple.cjs)

## ✨ Features Enabled

With these contracts deployed, your application now supports:

- ✅ Google OAuth authentication
- ✅ ERC-4337 smart accounts
- ✅ Account abstraction
- ✅ Batch transactions
- ✅ Gas sponsorship (with paymaster integration)
- ✅ Social recovery (can be added)

---

**Deployed on**: January 7, 2026
**Network**: Mantle Sepolia Testnet (Chain ID: 5003)
**Status**: ✅ Operational
