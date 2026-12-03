import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import enTranslations from "@/app/translations/en.json";
import frTranslations from "@/app/translations/fr.json";

export type Language = "en" | "fr";

const resources = {
  en: { translation: enTranslations },
  fr: { translation: frTranslations },
};

void i18next.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

export default i18next;
