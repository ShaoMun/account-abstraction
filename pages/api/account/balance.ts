import type { NextApiRequest, NextApiResponse } from "next";
import { ethers } from "ethers";
import { MANTLE_SEPOLIA } from "../../../lib/mantle";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { address } = req.query;

    if (!address || typeof address !== "string" || !ethers.isAddress(address)) {
      return res.status(400).json({ error: "Invalid address" });
    }

    const provider = new ethers.JsonRpcProvider(MANTLE_SEPOLIA.rpcUrl);
    const balance = await provider.getBalance(address);

    return res.status(200).json({
      balance: balance.toString(),
      address,
    });
  } catch (error: any) {
    console.error("Error getting balance:", error);
    return res.status(500).json({ error: error.message || "Failed to get balance" });
  }
}
