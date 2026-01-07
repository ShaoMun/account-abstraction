import { ethers } from "ethers";
import { MANTLE_SEPOLIA, ENTRY_POINT_ADDRESS, SIMPLE_ACCOUNT_FACTORY_ABI, SIMPLE_ACCOUNT_ABI, UserOperation } from "./mantle";

// Contract addresses (you'll need to deploy these or use pre-deployed ones)
const FACTORY_ADDRESS = process.env.NEXT_PUBLIC_FACTORY_ADDRESS || "0x0000000000000000000000000000000000000000";

export class SmartAccountManager {
  private provider: ethers.JsonRpcProvider;
  private factory: ethers.Contract;
  private privateKey: string;

  constructor(privateKey: string, rpcUrl?: string) {
    this.privateKey = privateKey;
    this.provider = new ethers.JsonRpcProvider(rpcUrl || MANTLE_SEPOLIA.rpcUrl);

    if (FACTORY_ADDRESS !== "0x0000000000000000000000000000000000000000") {
      this.factory = new ethers.Contract(FACTORY_ADDRESS, SIMPLE_ACCOUNT_FACTORY_ABI, this.provider);
    }
  }

  /**
   * Get or create a smart account for the given owner
   */
  async getAccount(ownerAddress: string): Promise<string> {
    try {
      if (!this.factory) {
        throw new Error("Factory contract not deployed. Please deploy the SimpleAccountFactory contract.");
      }

      // Check if account already exists
      const existingAccount = await this.factory.getAccount(ownerAddress);
      if (existingAccount !== ethers.ZeroAddress) {
        return existingAccount;
      }

      // Predict the address
      const predictedAddress = await this.factory.getAddress(ownerAddress);
      return predictedAddress;
    } catch (error) {
      console.error("Error getting account:", error);
      throw error;
    }
  }

  /**
   * Deploy the smart account (if not already deployed)
   */
  async deployAccount(ownerAddress: string): Promise<string> {
    try {
      if (!this.factory) {
        throw new Error("Factory contract not deployed");
      }

      const wallet = new ethers.Wallet(this.privateKey, this.provider);
      const factoryWithSigner = this.factory.connect(wallet);

      const tx = await factoryWithSigner.createAccount(ownerAddress);
      const receipt = await tx.wait();

      // Get the account address from the event
      const accountCreatedEvent = receipt?.logs.find((log: any) => {
        try {
          const parsed = this.factory.interface.parseLog(log);
          return parsed.name === "AccountCreated";
        } catch {
          return false;
        }
      });

      if (accountCreatedEvent) {
        const parsed = this.factory.interface.parseLog(accountCreatedEvent);
        return parsed.args.account;
      }

      // Fallback: get account address
      return await this.getAccount(ownerAddress);
    } catch (error) {
      console.error("Error deploying account:", error);
      throw error;
    }
  }

  /**
   * Get the balance of the smart account
   */
  async getBalance(accountAddress: string): Promise<bigint> {
    const balance = await this.provider.getBalance(accountAddress);
    return balance;
  }

  /**
   * Create a UserOperation to send funds
   */
  async createUserOperation(
    from: string,
    to: string,
    value: bigint,
    data: string = "0x"
  ): Promise<UserOperation> {
    const account = new ethers.Contract(from, SIMPLE_ACCOUNT_ABI, this.provider);
    const nonce = await account.nonce();

    // Encode the execute call
    const callData = account.interface.encodeFunctionData("execute", [to, value, data]);

    // Get gas estimates
    const gasPrice = await this.provider.getFeeData();

    return {
      sender: from,
      nonce: ethers.toBeHex(nonce),
      initCode: "0x",
      callData,
      callGasLimit: ethers.toBeHex(100000), // Conservative estimate
      verificationGasLimit: ethers.toBeHex(200000),
      preVerificationGas: ethers.toBeHex(50000),
      maxFeePerGas: gasPrice.maxFeePerGas || ethers.toBeHex(1000000000),
      maxPriorityFeePerGas: gasPrice.maxPriorityFeePerGas || ethers.toBeHex(1000000000),
      paymaster: ethers.ZeroAddress,
      paymasterData: "0x",
      signature: "0x", // Will be signed later
    };
  }

  /**
   * Sign a UserOperation
   */
  async signUserOperation(userOp: UserOperation, userOpHash: string): Promise<string> {
    const wallet = new ethers.Wallet(this.privateKey);

    // Sign the hash
    const signature = await wallet.signMessage(ethers.getBytes(userOpHash));

    // Convert to Ethereum signed message format
    const ethSignedHash = ethers.keccak256(
      ethers.AbiCoder.defaultAbiCoder().encode(
        ["string", "bytes32"],
        ["\x19Ethereum Signed Message:\n32", userOpHash]
      )
    );

    const signingKey = new ethers.SigningKey(this.privateKey);
    const signatureDer = signingKey.sign(ethSignedHash);

    // Concatenate r, s, v
    return ethers.solidityPacked(
      ["bytes32", "bytes32", "uint8"],
      [signatureDer.r, signatureDer.s, signatureDer.v + 27]
    );
  }

  /**
   * Send a UserOperation through a bundler
   */
  async sendUserOperation(userOp: UserOperation): Promise<string> {
    const bundlerUrl = process.env.NEXT_PUBLIC_BUNDLER_URL || "https://rpc.ankr.com/eth/v0.1/bundler";

    try {
      const response = await fetch(bundlerUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "eth_sendUserOperation",
          params: [userOp, ENTRY_POINT_ADDRESS],
        }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error.message);
      }

      return data.result;
    } catch (error) {
      console.error("Error sending UserOperation:", error);
      throw error;
    }
  }

  /**
   * Send a transaction (simplified - using direct eth_sendTransaction for testing)
   */
  async sendTransaction(
    from: string,
    to: string,
    value: bigint
  ): Promise<ethers.ContractTransactionReceipt> {
    try {
      // For testing, we'll use a simpler approach with a funded account
      const wallet = new ethers.Wallet(this.privateKey, this.provider);

      // Get the account contract
      const account = new ethers.Contract(from, SIMPLE_ACCOUNT_ABI, wallet);

      // Execute the transaction through the account
      const tx = await account.execute(to, value, "0x", {
        gasLimit: 200000,
      });

      return await tx.wait();
    } catch (error) {
      console.error("Error sending transaction:", error);
      throw error;
    }
  }
}

/**
 * Generate a random private key for session-based signing
 */
export function generateSessionKey(): string {
  return ethers.Wallet.createRandom().privateKey;
}

/**
 * Get address from private key
 */
export function getAddressFromPrivateKey(privateKey: string): string {
  return new ethers.Wallet(privateKey).address;
}
