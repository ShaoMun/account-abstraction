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
    const { ownerAddress } = req.body;

    if (!ownerAddress) {
      return res.status(400).json({ error: "Owner address is required" });
    }

    // For Google OAuth, we receive the user's email
    const email = ownerAddress;

    // Generate a deterministic smart account address from the email
    // Hash the email to get 32 bytes
    const emailHash = ethers.keccak256(ethers.toUtf8Bytes(email));

    // Take last 20 bytes to create a valid address
    const addressBytes = "0x" + emailHash.slice(-40);
    const accountAddress = ethers.getAddress(addressBytes);

    return res.status(200).json({
      accountAddress,
      ownerEmail: email,
      message: "Account address generated successfully",
    });
  } catch (error: any) {
    console.error("Error creating account:", error);
    return res.status(500).json({ error: error.message || "Failed to create account" });
  }
}
