import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  console.log("Generating deployment wallet...\n");

  // Generate random wallet
  const wallet = ethers.Wallet.createRandom();

  console.log("=================================");
  console.log("DEPLOYMENT WALLET CREATED");
  console.log("=================================\n");
  console.log("Address:", wallet.address);
  console.log("Private Key:", wallet.privateKey);
  console.log("\nIMPORTANT:");
  console.log("1. Fund this address with testnet MNT from:");
  console.log("   https://faucet.sepolia.mantle.xyz/");
  console.log("\n2. Add this to your .env.local file:");
  console.log(`   DEPLOYER_PRIVATE_KEY=${wallet.privateKey}`);
  console.log("\n3. After funding, run: npx hardhat run scripts/deploy.ts --network mantleSepolia\n");

  // Save to file
  const deploymentDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir, { recursive: true });
  }

  const walletInfo = {
    address: wallet.address,
    privateKey: wallet.privateKey,
    network: "mantle-sepolia",
    faucet: "https://faucet.sepolia.mantle.xyz/",
    createdAt: new Date().toISOString(),
  };

  fs.writeFileSync(
    path.join(deploymentDir, "wallet.json"),
    JSON.stringify(walletInfo, null, 2)
  );

  console.log("✓ Wallet info saved to deployments/wallet.json\n");

  return wallet;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
