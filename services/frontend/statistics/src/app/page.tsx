"use client";

import { useTranslation } from "react-i18next";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import EvolutionChart from "./components/EvolutionChart";
import MapChart from "./components/MapChart";
import TopContributors from "./components/TopContributors";
import LatestContributions from "./components/LatestContributions";

export default function Statistics() {
  const { t } = useTranslation();

  return (
    <Container className="py-5">
      <Row className="mb-4">
        <Col lg={8}>
          <EvolutionChart />
        </Col>
        <Col lg={4}>
          <MapChart />
        </Col>
      </Row>
      <Row className="mb-4">
        <Col lg={6}>
          <h2 className="stat-title">{t("statistics.topContributors.title")}</h2>
          <TopContributors />
        </Col>
        <Col lg={6}>
          <h2 className="stat-title">{t("statistics.latestContributors.title")}</h2>
          <LatestContributions />
        </Col>
      </Row>
    </Container>
  );
}
