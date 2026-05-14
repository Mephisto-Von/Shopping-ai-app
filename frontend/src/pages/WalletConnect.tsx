import { useEffect, useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useAuthStore } from "../stores/authStore";
import { getWalletInfo, linkWallet, getWalletBalance, type WalletInfo } from "../utils/api";

export function WalletConnect() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuthStore();
  const [wallet, setWallet] = useState<WalletInfo | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<"easypaisa" | "jazzcash">("easypaisa");
  const [showDisconnect, setShowDisconnect] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) { setLocation("/auth"); return; }
    Promise.all([
      getWalletInfo().then(setWallet).catch(() => {}),
      getWalletBalance().then((b) => setBalance(b.balance)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleConnect = async () => {
    setConnecting(true);
    setError(null);
    try {
      const state = Math.random().toString(36).slice(2);
      const codeVerifier = btoa(crypto.getRandomValues(new Uint8Array(32)).join(""));
      const codeChallenge = btoa(codeVerifier);
      localStorage.setItem("pkce_verifier", codeVerifier);
      const redirectUri = `${window.location.origin}/wallet/callback`;
      const authUrl = selectedProvider === "easypaisa"
        ? `https://easypaisa.com.pk/oauth/authorize?response_type=code&client_id=shopai&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&code_challenge=${codeChallenge}&code_challenge_method=S256`
        : `https://jazzcash.com.pk/oauth/authorize?response_type=code&client_id=shopai&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&code_challenge=${codeChallenge}&code_challenge_method=S256`;
      window.location.href = authUrl;
    } catch {
      setError(t("wallet.connect_error"));
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await linkWallet(wallet!.provider, "__disconnect__");
      setWallet(null);
      setBalance(null);
      setShowDisconnect(false);
    } catch {}
  };

  if (!isAuthenticated) return null;

  return (
    <div class="pb-20">
      <div class="px-4 pt-4 pb-4 flex items-center gap-3 border-b border-slate-100 dark:border-slate-700">
        <button onClick={() => setLocation("/profile")} class="p-1 -ml-1 text-slate-400 hover:text-slate-600">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("wallet.title")}</h1>
      </div>

      {loading ? (
        <div class="p-4 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} class="h-16 skeleton-shimmer rounded-xl" />
          ))}
        </div>
      ) : wallet?.linked ? (
        <div class="p-4 space-y-4">
          <div class="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-6 text-white">
            <p class="text-sm opacity-80 mb-1">{t("wallet.balance")}</p>
            <p class="text-3xl font-bold">Rs. {(balance ?? 0).toLocaleString()}</p>
            <p class="text-xs opacity-60 mt-2">{wallet.provider === "easypaisa" ? "Easypaisa" : "JazzCash"} • {wallet.accountNumber?.slice(-4) ? `****${wallet.accountNumber.slice(-4)}` : ""}</p>
          </div>

          <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4 space-y-3">
            <div class="flex justify-between text-sm">
              <span class="text-slate-500">{t("wallet.account_name")}</span>
              <span class="font-medium text-slate-800 dark:text-slate-200">{wallet.accountName}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-slate-500">{t("wallet.account_number")}</span>
              <span class="font-medium text-slate-800 dark:text-slate-200">{wallet.accountNumber}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-slate-500">{t("wallet.linked")}</span>
              <span class="text-green-500 font-medium">{wallet.linkedAt ? new Date(wallet.linkedAt).toLocaleDateString() : t("wallet.linked")}</span>
            </div>
          </div>

          {showDisconnect ? (
            <div class="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 border border-red-200 dark:border-red-900/30">
              <p class="text-sm text-red-600 dark:text-red-400 mb-3">{t("wallet.disconnect_confirm")}</p>
              <div class="flex gap-2">
                <button onClick={() => setShowDisconnect(false)} class="flex-1 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400">{t("common.cancel")}</button>
                <button onClick={handleDisconnect} class="flex-1 py-2 bg-red-500 text-white rounded-lg text-sm font-medium">{t("wallet.unlink")}</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowDisconnect(true)} class="w-full py-3 border border-red-200 dark:border-red-900/50 text-red-500 rounded-xl text-sm font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
              {t("wallet.unlink")}
            </button>
          )}
        </div>
      ) : (
        <div class="p-4 space-y-4">
          <p class="text-sm text-slate-500 dark:text-slate-400 text-center">{t("wallet.connect")}</p>

          <div class="grid grid-cols-2 gap-3">
            <button
              onClick={() => setSelectedProvider("easypaisa")}
              class={`p-4 rounded-xl border-2 text-center transition-all ${
                selectedProvider === "easypaisa"
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                  : "border-slate-200 dark:border-slate-700 hover:border-blue-300"
              }`}
            >
              <div class="text-lg mb-1">💳</div>
              <p class="text-sm font-medium text-slate-700 dark:text-slate-300">{t("wallet.easypaisa")}</p>
            </button>
            <button
              onClick={() => setSelectedProvider("jazzcash")}
              class={`p-4 rounded-xl border-2 text-center transition-all ${
                selectedProvider === "jazzcash"
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                  : "border-slate-200 dark:border-slate-700 hover:border-blue-300"
              }`}
            >
              <div class="text-lg mb-1">💳</div>
              <p class="text-sm font-medium text-slate-700 dark:text-slate-300">{t("wallet.jazzcash")}</p>
            </button>
          </div>

          {error && (
            <p class="text-sm text-red-500 text-center">{error}</p>
          )}

          <button
            onClick={handleConnect}
            disabled={connecting}
            class="w-full py-3 bg-blue-500 text-white rounded-xl font-medium text-sm hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {connecting ? (
              <><span class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> {t("wallet.connecting")}</>
            ) : (
              <>{t("wallet.authorize")} — {selectedProvider === "easypaisa" ? "Easypaisa" : "JazzCash"}</>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
