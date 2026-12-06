import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

// Import translation JSON files
import enTranslation from "./locales/en/translation.json";
import arTranslation from "./locales/ar/translation.json";
import frTranslation from "./locales/fr/translation.json";

const resources = {
  en: { translation: enTranslation },
  ar: { translation: arTranslation },
  fr: { translation: frTranslation }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

// Handle RTL direction and font updates automatically
i18n.on("languageChanged", (lng) => {
  const dir = lng === "ar" ? "rtl" : "ltr";
  document.documentElement.dir = dir;
  document.documentElement.lang = lng;
  
  // Font adjustment for Arabic premium look
  if (lng === "ar") {
    document.body.style.fontFamily = "'Almarai', 'Inter', sans-serif";
  } else {
    document.body.style.fontFamily = "'Inter', sans-serif";
  }
});

// Initialize direction on load
const initialLng = i18n.language || "en";
document.documentElement.dir = initialLng === "ar" ? "rtl" : "ltr";
document.documentElement.lang = initialLng;
if (initialLng === "ar") {
  document.body.style.fontFamily = "'Almarai', 'Inter', sans-serif";
}

export default i18n;
