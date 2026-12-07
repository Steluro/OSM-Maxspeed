"use client";

import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import EvolutionChart from "./components/EvolutionChart";
import MapChart from "./components/MapChart";

export default function Statistics() {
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
    </Container>
  );
}
