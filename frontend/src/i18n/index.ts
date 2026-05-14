import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import ur from "./ur.json";

const savedLang = typeof window !== "undefined" ? localStorage.getItem("language") : null;
const browserLang = typeof navigator !== "undefined" ? navigator.language?.split("-")[0] : "en";
const detectedLang = savedLang || (browserLang === "ur" ? "ur" : "en");

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ur: { translation: ur } },
  lng: detectedLang,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
