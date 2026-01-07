const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const { execSync } = require("child_process");

dotenv.config({ path: ".env.local" });

async function compileContracts() {
  console.log("🔨 Compiling contracts...\n");

  try {
    // Try using solcjs
    execSync("npx solcjs contracts/*.sol --bin --abi --include-gas=false -o artifacts", {
      stdio: "inherit",
      cwd: path.join(__dirname, "..")
    });
    console.log("✅ Contracts compiled\n");
    return true;
  } catch (error) {
    console.log("⚠️  Compilation failed, using pre-compiled artifacts if available\n");
    return false;
  }
}

async function main() {
  console.log("\n🚀 Starting deployment to Mantle Sepolia...\n");

  const RPC_URL = "https://rpc.sepolia.mantle.xyz";
  const PRIVATE_KEY = process.env.DEPLOYER_PRIVATE_KEY;

  if (!PRIVATE_KEY) {
    throw new Error("DEPLOYER_PRIVATE_KEY not found in .env.local");
  }

  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

  console.log("📜 Deploying with account:", wallet.address);

  // Check balance
  const balance = await provider.getBalance(wallet.address);
  console.log("💰 Balance:", ethers.formatEther(balance), "MNT\n");

  if (balance === 0n) {
    throw new Error("❌ Insufficient balance!");
  }

  const ENTRY_POINT_ADDRESS = "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789";

  // Try to compile or use existing artifacts
  await compileContracts();

  // Check if artifacts exist
  const artifactsDir = path.join(__dirname, "..", "artifacts");
  const simpleAccountBin = path.join(artifactsDir, "contracts_SimpleAccount_sol_SimpleAccount.bin");
  const simpleAccountAbi = path.join(artifactsDir, "contracts_SimpleAccount_sol_SimpleAccount.abi");
  const factoryBin = path.join(artifactsDir, "contracts_SimpleAccountFactory_sol_SimpleAccountFactory.bin");
  const factoryAbi = path.join(artifactsDir, "contracts_SimpleAccountFactory_sol_SimpleAccountFactory.abi");

  if (!fs.existsSync(simpleAccountBin)) {
    throw new Error("Contract artifacts not found. Please compile contracts first.");
  }

  // Read compiled artifacts
  const simpleAccountBytecode = fs.readFileSync(simpleAccountBin, "utf8").trim();
  const simpleAccountInterface = JSON.parse(fs.readFileSync(simpleAccountAbi, "utf8"));
  const factoryBytecode = fs.readFileSync(factoryBin, "utf8").trim();
  const factoryInterface = JSON.parse(fs.readFileSync(factoryAbi, "utf8"));

  // Deploy SimpleAccount
  console.log("1️⃣  Deploying SimpleAccount...");
  const accountFactory = new ethers.ContractFactory(
    simpleAccountInterface,
    simpleAccountBytecode,
    wallet
  );

  const accountContract = await accountFactory.deploy(wallet.address, ENTRY_POINT_ADDRESS);
  console.log("📝 TX:", accountContract.deploymentTransaction().hash);
  await accountContract.waitForDeployment();
  const accountAddress = await accountContract.getAddress();
  console.log("✅ SimpleAccount:", accountAddress, "\n");

  // Deploy SimpleAccountFactory
  console.log("2️⃣  Deploying SimpleAccountFactory...");
  const factoryFactory = new ethers.ContractFactory(
    factoryInterface,
    factoryBytecode,
    wallet
  );

  const factoryContract = await factoryFactory.deploy(ENTRY_POINT_ADDRESS);
  console.log("📝 TX:", factoryContract.deploymentTransaction().hash);
  await factoryContract.waitForDeployment();
  const factoryAddress = await factoryContract.getAddress();
  console.log("✅ SimpleAccountFactory:", factoryAddress, "\n");

  // Save deployment info
  const deploymentDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir, { recursive: true });
  }

  const deploymentInfo = {
    network: "mantle-sepolia",
    chainId: 5003,
    deployedAt: new Date().toISOString(),
    contracts: {
      EntryPoint: ENTRY_POINT_ADDRESS,
      SimpleAccount: accountAddress,
      SimpleAccountFactory: factoryAddress,
    },
    deployer: wallet.address,
  };

  fs.writeFileSync(
    path.join(deploymentDir, "mantle-sepolia.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("✅ DEPLOYMENT SUCCESSFUL!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("\nEntryPoint:          ", ENTRY_POINT_ADDRESS);
  console.log("SimpleAccount:       ", accountAddress);
  console.log("SimpleAccountFactory:", factoryAddress);
  console.log("\n📝 Add to .env.local:");
  console.log(`NEXT_PUBLIC_FACTORY_ADDRESS=${factoryAddress}\n`);
  console.log("🔍 View on Explorer:");
  console.log(`https://sepolia.mantlescan.xyz/address/${accountAddress}`);
  console.log(`https://sepolia.mantlescan.xyz/address/${factoryAddress}\n`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  });
