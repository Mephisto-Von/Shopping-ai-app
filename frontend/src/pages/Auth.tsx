import { useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useAuthStore } from "../stores/authStore";
import { useUiStore } from "../stores/uiStore";

export function Auth() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const { login, signup, isLoading } = useAuthStore();
  const { language, setLanguage } = useUiStore();

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError("");

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        if (!agreed) {
          setError("Please agree to the terms");
          return;
        }
        await signup({ name, email, password, phone: phone || undefined, language });
      }
      setLocation("/");
    } catch (err: any) {
      setError(err.message || t("common.error"));
    }
  };

  return (
    <div class="min-h-screen flex flex-col justify-center px-6 pb-20">
      {/* Logo */}
      <div class="text-center mb-8">
        <div class="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/20">
          <span class="text-2xl font-bold text-white">AI</span>
        </div>
        <h1 class="text-2xl font-bold text-slate-800 dark:text-slate-100">{t("app.name")}</h1>
        <p class="text-sm text-slate-400 mt-1">{t("home.title")}</p>
      </div>

      {/* Tabs */}
      <div class="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1 mb-6">
        <button
          onClick={() => setIsLogin(true)}
          class={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
            isLogin ? "bg-white dark:bg-slate-700 text-blue-500 shadow-sm" : "text-slate-500 dark:text-slate-400"
          }`}
        >
          {t("auth.login")}
        </button>
        <button
          onClick={() => setIsLogin(false)}
          class={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
            !isLogin ? "bg-white dark:bg-slate-700 text-blue-500 shadow-sm" : "text-slate-500 dark:text-slate-400"
          }`}
        >
          {t("auth.signup")}
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} class="space-y-4">
        {!isLogin && (
          <div>
            <label class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">{t("auth.name")}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName((e.target as HTMLInputElement).value)}
              required
              class="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        )}

        <div>
          <label class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">{t("auth.email")}</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail((e.target as HTMLInputElement).value)}
            required
            class="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>

        {!isLogin && (
          <div>
            <label class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">{t("auth.phone")}</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone((e.target as HTMLInputElement).value)}
              class="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        )}

        <div>
          <label class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">{t("auth.password")}</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword((e.target as HTMLInputElement).value)}
            required
            minLength={6}
            class="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>

        {!isLogin && (
          <>
            <div>
              <label class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">{t("auth.language")}</label>
              <select
                value={language}
                onChange={(e) => setLanguage((e.target as HTMLSelectElement).value as "en" | "ur")}
                class="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="en">English</option>
                <option value="ur">اردو</option>
              </select>
            </div>

            <label class="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed((e.target as HTMLInputElement).checked)}
                class="mt-1 w-4 h-4 rounded border-slate-300 text-blue-500 focus:ring-blue-500"
              />
              <span class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{t("auth.terms")}</span>
            </label>
          </>
        )}

        {error && (
          <p class="text-sm text-red-500 text-center">{error}</p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          class="w-full py-3 bg-blue-500 text-white rounded-xl font-semibold text-sm hover:bg-blue-600 active:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {isLoading && (
            <svg class="w-4 h-4 animate-spin" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          {isLogin ? t("auth.login") : t("auth.signup")}
        </button>
      </form>
    </div>
  );
}
