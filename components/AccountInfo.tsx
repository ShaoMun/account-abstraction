import { MANTLE_SEPOLIA } from "../lib/mantle";

interface AccountInfoProps {
  accountAddress: string;
  balance: bigint;
  onRefresh: () => void;
}

export default function AccountInfo({ accountAddress, balance, onRefresh }: AccountInfoProps) {
  const balanceInMnt = Number(balance) / 1e18;

  return (
    <div className="w-full max-w-2xl rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
          Smart Account
        </h2>
        <button
          onClick={onRefresh}
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
        >
          Refresh
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-600 dark:text-zinc-400">
            Account Address
          </label>
          <div className="flex items-center gap-2">
            <code className="flex-1 overflow-x-auto rounded-lg bg-zinc-100 px-4 py-2 text-sm text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
              {accountAddress}
            </code>
            <button
              onClick={() => navigator.clipboard.writeText(accountAddress)}
              className="rounded-lg border border-zinc-300 bg-white p-2 text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
              title="Copy address"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-600 dark:text-zinc-400">
            Balance
          </label>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              {balanceInMnt.toFixed(4)}
            </span>
            <span className="text-lg text-zinc-600 dark:text-zinc-400">MNT</span>
          </div>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
            {balance.toString()} wei
          </p>
        </div>

        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-700">
          <label className="mb-2 block text-sm font-medium text-zinc-600 dark:text-zinc-400">
            Network
          </label>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-green-500"></div>
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              {MANTLE_SEPOLIA.name}
            </span>
            <span className="text-sm text-zinc-500 dark:text-zinc-500">
              (Chain ID: {MANTLE_SEPOLIA.chainId})
            </span>
          </div>
        </div>

        <div className="pt-4">
          <a
            href={`${MANTLE_SEPOLIA.explorerUrl}/address/${accountAddress}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 underline dark:text-blue-400"
          >
            View on Explorer
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
