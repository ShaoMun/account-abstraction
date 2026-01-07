const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

function generateWallet() {
  const wallet = ethers.Wallet.createRandom();

  console.log("\n=================================");
  console.log("DEPLOYMENT WALLET CREATED");
  console.log("=================================\n");
  console.log("📍 Address:", wallet.address);
  console.log("🔑 Private Key:", wallet.privateKey);
  console.log("\n📝 NEXT STEPS:");
  console.log("1️⃣  Fund this address with testnet MNT from:");
  console.log("   https://faucet.sepolia.mantle.xyz/");
  console.log("\n2️⃣  Add this to your .env.local file:");
  console.log(`   DEPLOYER_PRIVATE_KEY=${wallet.privateKey}`);
  console.log("\n3️⃣  After funding, run: npm run deploy\n");

  // Save to file
  const deploymentDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir, { recursive: true });
  }

  const walletInfo = {
    address: wallet.address,
    privateKey: wallet.privateKey,
    network: "mantle-sepolia",
    rpc: "https://rpc.sepolia.mantle.xyz",
    faucet: "https://faucet.sepolia.mantle.xyz/",
    createdAt: new Date().toISOString(),
  };

  fs.writeFileSync(
    path.join(deploymentDir, "wallet.json"),
    JSON.stringify(walletInfo, null, 2)
  );

  console.log("✅ Wallet info saved to deployments/wallet.json\n");

  return wallet;
}

// Run if called directly
if (require.main === module) {
  generateWallet();
}

module.exports = { generateWallet };
