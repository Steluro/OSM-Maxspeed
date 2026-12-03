"use client";

import Image from "next/image";

import { Navbar, Nav, Container, Button } from "react-bootstrap";

export default function AppNavbar() {
  return (
    <Navbar bg="light" border-bottom="true" expand="lg">
      <Container>
        <Navbar.Brand href="/" className="d-flex align-items-center">
          <Image src="/favicon.ico" alt="Logo" width={32} height={32} className="me-2" priority />
          {' '}OSM Maxspeed
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-2">
            <Nav.Link href="/">Home</Nav.Link>
            <Nav.Link href="/statistics">Statistics</Nav.Link>
            <Nav.Link href="/edition">Edition</Nav.Link>
            <Nav.Link
              href="https://wiki.openstreetmap.org/wiki/Key:maxspeed"
              target="_blank"
              rel="noopener noreferrer"
            >
              Wiki <span aria-hidden="true">↗</span>
              <span className="visually-hidden">(opens in a new tab)</span>
            </Nav.Link>
          </Nav>
          <Button href="/login" variant="outline-primary" className="ms-auto">
            Login
          </Button>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

