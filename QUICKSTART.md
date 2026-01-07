# 🚀 Quick Start Guide

Get your ERC-4337 Account Abstraction app running in 5 minutes!

## ⚡ Fast Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add:
- Your Google OAuth credentials (from https://console.cloud.google.com/)
- Generate `NEXTAUTH_SECRET`: `openssl rand -base64 32`

### 3. Run the App

```bash
npm run dev
```

Visit http://localhost:3000

## 🎯 What You Can Do

✅ **Sign in with Google** - Creates your smart account automatically
✅ **View your balance** - See your MNT balance on Mantle Sepolia
✅ **Send MNT** - Transfer tokens to any address
✅ **Receive MNT** - Share your smart account address

## 🧪 Test the App

### Get Testnet MNT

1. Copy your smart account address (shown after login)
2. Visit https://faucet.sepolia.mantle.xyz/
3. Paste your address and request MNT

### Send a Transaction

1. Enter recipient address
2. Enter amount (in MNT)
3. Click "Send"
4. View transaction on Mantle explorer

## 📱 Your Smart Account

After signing in with Google, you'll get a unique smart account address:

```
Smart Account: 0x...
Balance: 0.0 MNT
```

This address:
- Is deterministic (same email = same address)
- Can send and receive MNT
- Works with any Ethereum wallet
- Persists across sessions

## 🔧 Need to Deploy Contracts?

If you want to deploy your own contracts:

```bash
# 1. Generate deployment wallet
node scripts/utils.js

# 2. Fund the wallet from https://faucet.sepolia.mantle.xyz/

# 3. Compile contracts
npx solcjs contracts/*.sol --bin --abi -o artifacts

# 4. Deploy
node scripts/deploy-simple.cjs

# 5. Update .env.local with factory address
```

## 🐛 Troubleshooting

**"Google OAuth not working"**
- Check redirect URI in Google Console
- Verify NEXTAUTH_URL matches
- Ensure NEXTAUTH_SECRET is set

**"Can't send transaction"**
- Make sure you have MNT balance
- Verify recipient address is valid
- Check you're on Mantle Sepolia network

**"Account creation failed"**
- Clear browser cache
- Check API routes are working
- Verify environment variables

## 📚 Learn More

- [Full Documentation](README.md)
- [Sample Guide](SAMPLE_GUIDE.md)
- [Deployment Details](DEPLOYMENT.md)

## 🎉 You're Ready!

Start exploring ERC-4337 Account Abstraction!

**Need help?** Check the [Sample Guide](SAMPLE_GUIDE.md) for detailed explanations.

---

Built with ❤️ using Next.js, ERC-4337, and Mantle
