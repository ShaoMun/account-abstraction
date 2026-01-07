import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Geist, Geist_Mono } from "next/font/google";
import LoginButton from "../components/LoginButton";
import AccountInfo from "../components/AccountInfo";
import SendTransaction from "../components/SendTransaction";
import { MANTLE_SEPOLIA } from "../lib/mantle";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function Home() {
  const { data: session, status } = useSession();
  const [accountAddress, setAccountAddress] = useState<string>("");
  const [balance, setBalance] = useState<bigint>(0n);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session?.user?.email) {
      createOrLoadAccount();
    }
  }, [session]);

  const createOrLoadAccount = async () => {
    setLoading(true);
    try {
      // Create account based on user email
      const response = await fetch("/api/account/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ownerAddress: session?.user?.email,
        }),
      });

      const data = await response.json();
      setAccountAddress(data.accountAddress);

      // Get initial balance
      if (data.accountAddress) {
        await refreshBalance(data.accountAddress);
      }
    } catch (error) {
      console.error("Error creating account:", error);
    } finally {
      setLoading(false);
    }
  };

  const refreshBalance = async (address: string) => {
    try {
      const response = await fetch(`/api/account/balance?address=${address}`);
      const data = await response.json();
      setBalance(BigInt(data.balance));
    } catch (error) {
      console.error("Error fetching balance:", error);
    }
  };

  const handleRefresh = () => {
    if (accountAddress) {
      refreshBalance(accountAddress);
    }
  };

  return (
    <div
      className={`${geistSans.className} ${geistMono.className} min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 font-sans dark:from-black dark:to-zinc-900`}
    >
      <nav className="border-b border-zinc-200 bg-white/80 backdrop-blur-sm dark:border-zinc-800 dark:bg-black/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  Account Abstraction
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  ERC-4337 on {MANTLE_SEPOLIA.name}
                </p>
              </div>
            </div>
            <LoginButton />
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {status === "loading" || loading ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="text-center">
              <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-zinc-200 border-t-zinc-900 dark:border-zinc-800 dark:border-t-white"></div>
              <p className="mt-4 text-zinc-600 dark:text-zinc-400">Loading...</p>
            </div>
          </div>
        ) : !session ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
            <div className="mb-8 rounded-full bg-zinc-900 p-6 dark:bg-white">
              <svg className="h-12 w-12 text-white dark:text-zinc-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="mb-4 text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              Welcome to Smart Account
            </h2>
            <p className="mb-8 max-w-md text-lg text-zinc-600 dark:text-zinc-400">
              Sign in with Google to create your ERC-4337 smart account on Mantle Sepolia testnet.
              Send and receive MNT with account abstraction.
            </p>
            <LoginButton />
          </div>
        ) : (
          <div className="space-y-8">
            <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="mb-4 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                Welcome, {session.user?.name}!
              </h2>
              <p className="text-zinc-600 dark:text-zinc-400">
                Your smart account is ready. You can send and receive MNT on the Mantle Sepolia testnet.
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              <div className="space-y-6">
                <AccountInfo
                  accountAddress={accountAddress}
                  balance={balance}
                  onRefresh={handleRefresh}
                />
              </div>

              <div className="space-y-6">
                <SendTransaction
                  accountAddress={accountAddress}
                  balance={balance}
                  onRefresh={handleRefresh}
                />

                <div className="w-full max-w-md rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                  <h3 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                    Receive MNT
                  </h3>
                  <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
                    Send MNT to your smart account address:
                  </p>
                  <div className="rounded-lg bg-zinc-100 p-4 dark:bg-zinc-800">
                    <code className="break-all text-sm text-zinc-900 dark:text-zinc-100">
                      {accountAddress}
                    </code>
                  </div>
                  <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-500">
                    Get testnet MNT from the Mantle Sepolia faucet
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-blue-200 bg-blue-50 p-6 dark:border-blue-900 dark:bg-blue-900/20">
              <h3 className="mb-2 font-semibold text-blue-900 dark:text-blue-100">
                About ERC-4337 Account Abstraction
              </h3>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                This demo implements a simple ERC-4337 smart account. In production, you would need to deploy the factory
                and account contracts, integrate with a bundler, and use a paymaster for gasless transactions.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
