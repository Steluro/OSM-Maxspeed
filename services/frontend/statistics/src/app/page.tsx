"use client";

import Container from "react-bootstrap/Container";
import EvolutionChart from "./components/EvolutionChart";

export default function Statistics() {
  return (
    <Container className="py-5">
      <EvolutionChart />
    </Container>
  );
}
