"use client";

import { useEffect } from "react";
import { I18nextProvider } from "react-i18next";
import i18next from "./i18n";
import Navbar from "./components/Navbar";

export default function ClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  useEffect(() => {
    const stored = localStorage.getItem("osm-maxspeed-lang");
    if (stored === "en" || stored === "fr") {
      i18next.changeLanguage(stored).catch((error) => {
        console.error("Failed to change language:", error);
      });
      document.documentElement.lang = stored;
    }
  }, []);

  return (
    <I18nextProvider i18n={i18next}>
      <Navbar />
      {children}
    </I18nextProvider>
  );
}
