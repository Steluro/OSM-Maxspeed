"use client";

import Container from "react-bootstrap/Container";
import { useTranslation } from "react-i18next";

import HomeCards from "./components/HomeCards";

export default function Home() {
  const { t } = useTranslation();

  return (
    <Container className="py-5">
      <div className="text-center mb-5">
        <h1 className="display-4 fw-bold">{t("home.title")}</h1>
        <p className="lead mt-3">{t("home.subtitle")}</p>
      </div>

      <HomeCards />
    </Container>
  );
}
