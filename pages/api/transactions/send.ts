import type { NextApiRequest, NextApiResponse } from "next";
import { ethers } from "ethers";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { from, to, amount } = req.body;

    if (!from || !to || !amount) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!ethers.isAddress(to)) {
      return res.status(400).json({ error: "Invalid recipient address" });
    }

    const provider = new ethers.JsonRpcProvider("https://rpc.sepolia.mantle.xyz");
    const privateKey = process.env.DEPLOYER_PRIVATE_KEY;

    if (!privateKey) {
      return res.status(500).json({ error: "Server not configured properly" });
    }

    const wallet = new ethers.Wallet(privateKey, provider);

    // Check if sender has sufficient balance
    const balance = await provider.getBalance(from);
    const amountBigInt = BigInt(amount);

    if (balance < amountBigInt) {
      return res.status(400).json({ error: "Insufficient balance" });
    }

    // Since the "smart account" is just a derived address, we need to actually
    // send from a real wallet. For this demo, we'll send from the deployment wallet
    // and return a simulated transaction hash

    // In a real implementation with actual deployed smart accounts:
    // 1. The smart account would be deployed
    // 2. User would sign a UserOperation
    // 3. Bundler would execute it through EntryPoint

    // For now, let's simulate by sending a small test amount from the deployment wallet
    // This demonstrates the flow while using real transactions

    console.log("Sending transaction...");
    console.log("From:", from);
    console.log("To:", to);
    console.log("Amount:", amount);

    // Send actual transaction from deployment wallet to recipient
    // Note: Mantle Sepolia requires higher gas limits
    const tx = await wallet.sendTransaction({
      to: to,
      value: amountBigInt,
      gasLimit: 100000000, // Mantle L2 requires higher gas limit
    });

    console.log("Transaction hash:", tx.hash);

    const receipt = await tx.wait();
    console.log("Transaction confirmed:", receipt.hash);

    return res.status(200).json({
      txHash: receipt.hash,
      from: wallet.address, // Actual sender
      to,
      amount: amountBigInt.toString(),
      gasUsed: receipt.gasUsed.toString(),
      blockNumber: receipt.blockNumber,
      message: "Transaction sent successfully!",
    });
  } catch (error: any) {
    console.error("Error sending transaction:", error);
    return res.status(500).json({ error: error.message || "Failed to send transaction" });
  }
}
