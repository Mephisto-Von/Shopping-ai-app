import { useCallback, useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useUiStore } from "../stores/uiStore";
import { cacheApiResponse, getCachedResponse, queueOfflineAction, checkOnlineStatus } from "../utils/offline";

interface ApiState<T> {
  data: T | null;
  error: string | null;
  isLoading: boolean;
}

export function useApi<T = unknown>() {
  const [state, setState] = useState<ApiState<T>>({ data: null, error: null, isLoading: false });
  const { t } = useTranslation();
  const isOnline = useUiStore((s) => s.isOnline);

  const getToken = () => localStorage.getItem("auth_token");

  const buildHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return headers;
  };

  const request = useCallback(
    async (url: string, options: RequestInit = {}): Promise<T> => {
      setState((s) => ({ ...s, isLoading: true, error: null }));

      if (!isOnline && options.method !== "GET") {
        queueOfflineAction({ type: url, payload: options.body });
        setState((s) => ({ ...s, isLoading: false }));
        throw new Error(t("common.offline"));
      }

      if (!isOnline && options.method === "GET") {
        const cached = getCachedResponse<T>(url);
        if (cached) {
          setState({ data: cached, error: t("common.offline"), isLoading: false });
          return cached;
        }
      }

      try {
        const res = await fetch(url, {
          ...options,
          headers: { ...buildHeaders(), ...(options.headers as Record<string, string>) },
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({ message: t("common.error") }));
          throw new Error(err.message || t("common.error"));
        }

        const data: T = await res.json();
        if (options.method === "GET") cacheApiResponse(url, data);
        setState({ data, error: null, isLoading: false });
        return data;
      } catch (e: any) {
        const cached = getCachedResponse<T>(url);
        if (cached) {
          setState({ data: cached, error: t("common.offline"), isLoading: false });
          return cached;
        }
        setState({ data: null, error: e.message || t("common.error"), isLoading: false });
        throw e;
      }
    },
    [isOnline, t]
  );

  const get = useCallback((url: string) => request(url), [request]);
  const post = useCallback((url: string, body: unknown) => request(url, { method: "POST", body: JSON.stringify(body) }), [request]);
  const put = useCallback((url: string, body: unknown) => request(url, { method: "PUT", body: JSON.stringify(body) }), [request]);
  const del = useCallback((url: string) => request(url, { method: "DELETE" }), [request]);

  return { ...state, get, post, put, del, request };
}
