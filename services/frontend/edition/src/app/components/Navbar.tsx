"use client";

import { Navbar, Nav, Container, Dropdown } from "react-bootstrap";
import { useTranslation } from "react-i18next";

export default function AppNavbar() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr";
  const setLang = (lng: "en" | "fr") => i18n.changeLanguage(lng);

  return (
    <Navbar bg="light" border-bottom="true" expand="lg">
      <Container>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-2">
            <Nav.Link href="/">{t("nav.back-to-home")}</Nav.Link>
          </Nav>
          <Dropdown className="ms-auto">
            <Dropdown.Toggle
              variant="outline-secondary"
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
