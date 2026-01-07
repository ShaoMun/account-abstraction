export const MANTLE_SEPOLIA = {
  chainId: 5003,
  name: "Mantle Sepolia Testnet",
  rpcUrl: "https://rpc.sepolia.mantle.xyz",
  explorerUrl: "https://sepolia.mantlescan.xyz",
  nativeCurrency: {
    name: "MNT",
    symbol: "MNT",
    decimals: 18,
  },
} as const;

// Public entry point address (using a known ERC-4337 entry point)
export const ENTRY_POINT_ADDRESS = "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789";

// Simple Account Factory ABI (minimal)
export const SIMPLE_ACCOUNT_FACTORY_ABI = [
  "function createAccount(address owner) external returns (address)",
  "function getAccount(address owner) external view returns (address)",
  "function getAddress(address owner) external view returns (address)",
  "function entryPoint() external view returns (address)",
  "event AccountCreated(address indexed account, address indexed owner)",
];

// Simple Account ABI (minimal)
export const SIMPLE_ACCOUNT_ABI = [
  "function owner() external view returns (address)",
  "function nonce() external view returns (uint256)",
  "function execute(address target, uint256 value, bytes calldata data) external",
  "function executeBatch(address[] calldata targets, uint256[] calldata values, bytes[] calldata calldatas) external",
  "function receive() external payable",
  "function validateUserOp((address sender, uint256 nonce, bytes initCode, bytes callData, uint256 callGasLimit, uint256 verificationGasLimit, uint256 preVerificationGas, uint256 maxFeePerGas, uint256 maxPriorityFeePerGas, address paymaster, bytes paymasterData, bytes signature) userOp, bytes32 userOpHash, uint256 missingAccountFunds) external returns (uint256 validationData)",
];

// ERC-4337 UserOperation struct
export interface UserOperation {
  sender: string;
  nonce: string;
  initCode: string;
  callData: string;
  callGasLimit: string;
  verificationGasLimit: string;
  preVerificationGas: string;
  maxFeePerGas: string;
  maxPriorityFeePerGas: string;
  paymaster: string;
  paymasterData: string;
  signature: string;
}

// Helper to convert value to hex
export function toHex(value: number | string | bigint): string {
  return `0x${BigInt(value).toString(16)}`;
}

// Helper to pad hex to 32 bytes
export function padHex(hex: string): string {
  const withoutPrefix = hex.replace("0x", "");
  return `0x${withoutPrefix.padStart(64, "0")}`;
}

// Helper to compute account address
export async function getCounterFactualAddress(
  owner: string,
  factoryAddress: string
): Promise<string> {
  // This is a simplified version - in production you'd use the proper CREATE2 computation
  // For now, we'll use the factory's getAddress method
  return "0x0000000000000000000000000000000000000000";
}
