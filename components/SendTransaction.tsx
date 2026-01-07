import { useState } from "react";
import { MANTLE_SEPOLIA } from "../lib/mantle";

interface SendTransactionProps {
  accountAddress: string;
  balance: bigint;
  onRefresh: () => void;
}

export default function SendTransaction({ accountAddress, balance, onRefresh }: SendTransactionProps) {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [txHash, setTxHash] = useState("");

  const handleSend = async () => {
    setError("");
    setTxHash("");
    setLoading(true);

    try {
      if (!recipient || !amount) {
        throw new Error("Please fill in all fields");
      }

      // Validate address
      if (!/^0x[a-fA-F0-9]{40}$/.test(recipient)) {
        throw new Error("Invalid recipient address");
      }

      const amountInWei = BigInt(Math.floor(parseFloat(amount) * 1e18));

      if (amountInWei > balance) {
        throw new Error("Insufficient balance");
      }

      // Call API to send transaction
      const response = await fetch("/api/transactions/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: accountAddress,
          to: recipient,
          amount: amountInWei.toString(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Transaction failed");
      }

      setTxHash(data.txHash);
      setRecipient("");
      setAmount("");
      onRefresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="mb-4 text-xl font-semibold text-zinc-900 dark:text-zinc-100">
        Send MNT
      </h2>

      <div className="space-y-4">
        <div>
          <label htmlFor="recipient" className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Recipient Address
          </label>
          <input
            id="recipient"
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x..."
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500"
          />
        </div>

        <div>
          <label htmlFor="amount" className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Amount (MNT)
          </label>
          <input
            id="amount"
            type="number"
            step="0.0001"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500"
          />
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        {txHash && (
          <div className="rounded-lg bg-green-50 p-3 text-sm text-green-800 dark:bg-green-900/20 dark:text-green-400">
            <p className="font-medium">Transaction sent!</p>
            <a
              href={`${MANTLE_SEPOLIA.explorerUrl}/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-600 underline dark:text-green-400"
            >
              View on Explorer
            </a>
          </div>
        )}

        <button
          onClick={handleSend}
          disabled={loading || !recipient || !amount}
          className="w-full rounded-lg bg-zinc-900 px-4 py-3 text-white transition-colors hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 dark:disabled:bg-zinc-700"
        >
          {loading ? "Sending..." : "Send"}
        </button>
      </div>
    </div>
  );
}
