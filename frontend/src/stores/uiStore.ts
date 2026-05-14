import { create } from "zustand";
import i18n from "../i18n";

interface Location {
  lat: number;
  lng: number;
  label: string;
}

interface UiState {
  theme: "light" | "dark";
  language: "en" | "ur";
  isOnline: boolean;
  location: Location | null;
  locationPermission: "granted" | "denied" | "prompt";
  toggleTheme: () => void;
  setLanguage: (lang: "en" | "ur") => void;
  setOnline: (online: boolean) => void;
  setLocation: (loc: Location | null) => void;
  setLocationPermission: (perm: "granted" | "denied" | "prompt") => void;
}

const savedTheme = (typeof window !== "undefined" ? localStorage.getItem("theme") : null) as "light" | "dark" | null;
const savedLang = (typeof window !== "undefined" ? localStorage.getItem("language") : null) as "en" | "ur" | null;

if (savedTheme === "dark" || (!savedTheme && typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
  document.documentElement.classList.add("dark");
}

export const useUiStore = create<UiState>((set) => ({
  theme: savedTheme || (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
  language: savedLang || (typeof navigator !== "undefined" && navigator.language?.startsWith("ur") ? "ur" : "en"),
  isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
  location: null,
  locationPermission: "prompt",

  toggleTheme: () =>
    set((state) => {
      const next = state.theme === "light" ? "dark" : "light";
      localStorage.setItem("theme", next);
      if (next === "dark") document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
      return { theme: next };
    }),

  setLanguage: (lang) => {
    localStorage.setItem("language", lang);
    i18n.changeLanguage(lang);
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    set({ language: lang });
  },

  setOnline: (online) => set({ isOnline: online }),
  setLocation: (loc) => set({ location: loc }),
  setLocationPermission: (perm) => set({ locationPermission: perm }),
}));
