"use client";

import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Row } from "react-bootstrap";
import { useTranslation } from "react-i18next";

export default function HomeCards() {
  const { t } = useTranslation();

  return (
    <Row className="g-4 justify-content-center">
      <Col md={4} lg={3}>
        <Card className="h-100 shadow-sm">
          <CardBody className="text-center d-flex flex-column">
            <CardTitle className="card-title fw-bold">
              {t("home.statistics.title")}
            </CardTitle>
            <CardText className="flex-grow-1">
              {t("home.statistics.text")}
            </CardText>
            <Link
              href="/statistics"
              className="mt-auto btn btn-primary w-100"
            >
              {t("home.statistics.button")}
            </Link>
          </CardBody>
        </Card>
      </Col>

      <Col md={4} lg={3}>
        <Card className="h-100 shadow-sm">
          <CardBody className="text-center d-flex flex-column">
            <CardTitle className="card-title fw-bold">
              {t("home.edition.title")}
            </CardTitle>
            <CardText className="flex-grow-1">
              {t("home.edition.text")}
            </CardText>
            <Link href="/edition" className="mt-auto btn btn-primary w-100">
              {t("home.edition.button")}
            </Link>
          </CardBody>
        </Card>
      </Col>

      <Col md={4} lg={3}>
        <Card className="h-100 shadow-sm">
          <CardBody className="text-center d-flex flex-column">
            <CardTitle className="card-title fw-bold">
              {t("home.wiki.title")}
            </CardTitle>
            <CardText className="flex-grow-1">{t("home.wiki.text")}</CardText>
            <a
              href="https://wiki.openstreetmap.org/wiki/Key:maxspeed"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto btn btn-outline-primary w-100"
            >
              {t("home.wiki.button")} <span aria-hidden="true">↗</span>
              <span className="visually-hidden">(opens in a new tab)</span>
            </a>
          </CardBody>
        </Card>
      </Col>
    </Row>
  );
}
