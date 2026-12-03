"use client";

import Container from "react-bootstrap/Container";
import { useTranslation } from "react-i18next";

export default function Statistics() {
  const { t } = useTranslation();

  return (
    <Container className="py-5">
      <div className="text-center mb-5">
        <h1 className="display-4 fw-bold">{t("statistics.title")}</h1>
        <p className="lead mt-3">{t("statistics.subtitle")}</p>
      </div>
    </Container>
  );
}
