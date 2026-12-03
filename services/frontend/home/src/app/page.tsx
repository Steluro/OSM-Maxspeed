"use client";

import Link from "next/link";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  CardTitle,
  CardText,
} from "react-bootstrap";

export default function Home() {
  return (
    <Container className="py-5">
      <div className="text-center mb-5">
        <h1 className="display-4 fw-bold">OSM Maxspeed</h1>
        <p className="lead mt-3">
          View, edit, and contribute to maximum speed data in OpenStreetMap.
        </p>
      </div>

      <Row className="g-4 justify-content-center">
        <Col md={4} lg={3}>
          <Card className="h-100 shadow-sm">
            <CardBody className="text-center d-flex flex-column">
              <CardTitle className="card-title fw-bold">Statistics</CardTitle>
              <CardText className="flex-grow-1">
                Explore key figures about maxspeed tagging in OpenStreetMap.
              </CardText>
              <Link
                href="/statistics"
                className="mt-auto btn btn-primary w-100"
              >
                View statistics
              </Link>
            </CardBody>
          </Card>
        </Col>

        <Col md={4} lg={3}>
          <Card className="h-100 shadow-sm">
            <CardBody className="text-center d-flex flex-column">
              <CardTitle className="card-title fw-bold">Edition</CardTitle>
              <CardText className="flex-grow-1">
                Help improve maxspeed data by editing information on the map.
              </CardText>
              <Link href="/edition" className="mt-auto btn btn-primary w-100">
                Go to edition
              </Link>
            </CardBody>
          </Card>
        </Col>

        <Col md={4} lg={3}>
          <Card className="h-100 shadow-sm">
            <CardBody className="text-center d-flex flex-column">
              <CardTitle className="card-title fw-bold">Wiki</CardTitle>
              <CardText className="flex-grow-1">
                Consult the OpenStreetMap wiki documentation about maxspeed.
              </CardText>
              <a
                href="https://wiki.openstreetmap.org/wiki/Key:maxspeed"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto btn btn-outline-primary w-100"
              >
                Open wiki <span aria-hidden="true">↗</span>
                <span className="visually-hidden">(opens in a new tab)</span>
              </a>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
