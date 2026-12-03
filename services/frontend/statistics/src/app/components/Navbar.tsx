"use client";

import Image from "next/image";

import { Navbar, Nav, Container, Dropdown } from "react-bootstrap";
import { useTranslation } from "react-i18next";

export default function AppNavbar() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr";
  const setLang = (lng: "en" | "fr") => i18n.changeLanguage(lng);

  return (
    <Navbar bg="light" border-bottom="true" expand="lg">
      <Container>
        <Navbar.Brand href="/" className="d-flex align-items-center">
          <Image
            src="/statistics/favicon.ico"
            alt="Logo"
            width={32}
            height={32}
            className="me-2"
            priority
          />{" "}
          OSM Maxspeed
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-2">
            <Nav.Link href="/">{t("nav.home")}</Nav.Link>
            <Nav.Link href="/statistics">{t("nav.statistics")}</Nav.Link>
            <Nav.Link href="/edition">{t("nav.edition")}</Nav.Link>
            <Nav.Link
              href="https://wiki.openstreetmap.org/wiki/Key:maxspeed"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("nav.wiki")} <span aria-hidden="true">↗</span>
              <span className="visually-hidden">(opens in a new tab)</span>
            </Nav.Link>
          </Nav>
          <Dropdown className="ms-auto">
            <Dropdown.Toggle
              variant="outline-primary"
              size="sm"
              className="text-nowrap"
              style={{
                minWidth: "95px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "6px",
              }}
            >
              {lang === "en" ? "🇺🇸 EN" : "🇫🇷 FR"}
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item onClick={() => setLang("en")}>
                🇺🇸 English
              </Dropdown.Item>
              <Dropdown.Item onClick={() => setLang("fr")}>
                🇫🇷 Français
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
