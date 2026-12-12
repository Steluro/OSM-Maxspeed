"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Accordion, Pagination } from "react-bootstrap";

type MaxspeedChange = {
  way_id: string;
  old_maxspeed: string;
  new_maxspeed: string;
};

type LatestContribution = {
  timestamp: string;
  username: string;
  comment: string;
  changes: MaxspeedChange[];
};

const USERNAMES = [
  "alice",
  "bob",
  "charlie",
  "diana",
  "eloise",
  "felix",
  "grace",
  "hugo",
  "iris",
  "jack",
];

const COMMENTS = [
  "Residential area speed reduction",
  "Highway limit alignment",
  "School zone update",
  "Rural road adjustment",
  "City center zone",
  "Near playgrounds",
  "Nighttime limit review",
  "Roadwork signage update",
  "Accident blackspot treatment",
  "Municipal council decision",
];

const SPEED_CHANGES = [
  { old_maxspeed: "130", new_maxspeed: "110" },
  { old_maxspeed: "110", new_maxspeed: "90" },
  { old_maxspeed: "90", new_maxspeed: "70" },
  { old_maxspeed: "80", new_maxspeed: "50" },
  { old_maxspeed: "70", new_maxspeed: "50" },
  { old_maxspeed: "50", new_maxspeed: "30" },
  { old_maxspeed: "50", new_maxspeed: "20" },
  { old_maxspeed: "30", new_maxspeed: "20" },
];

const TOTAL_ENTRIES = 1000;
const PAGE_SIZE = 10;

// Renders a truncated set of page numbers so the pagination stays usable
// even with a huge total number of pages.
const getVisiblePages = (currentPage: number, totalPages: number) => {
  const pages: (number | "...")[] = [];
  const delta = 2;

  if (totalPages <= 2 * delta + 3) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
    return pages;
  }

  pages.push(1);
  if (currentPage > delta + 2) pages.push("...");

  const start = Math.max(2, currentPage - delta);
  const end = Math.min(totalPages - 1, currentPage + delta);

  for (let i = start; i <= end; i++) pages.push(i);

  if (currentPage < totalPages - delta - 1) pages.push("...");
  pages.push(totalPages);

  return pages;
};

// Generates only one page of placeholder data, as a real API would do.
// Placeholder data until a real statistics data source is wired up.
const generateLatestContributionsPage = (
  page: number,
  pageSize: number,
): LatestContribution[] => {
  const start = (page - 1) * pageSize;
  return Array.from({ length: pageSize }, (_, offset) => {
    const index = start + offset;
    if (index >= TOTAL_ENTRIES) {
      return null as unknown as LatestContribution;
    }
    const changeCount = 1 + (index % 4);
    return {
      timestamp: new Date(
        new Date("2026-12-06T12:00:00Z").getTime() - index * 900000,
      ).toISOString(),
      username: USERNAMES[index % USERNAMES.length],
      comment: COMMENTS[index % COMMENTS.length],
      changes: Array.from({ length: changeCount }, (_, changeIndex) => ({
        way_id: String(10000000 + index * 4 + changeIndex),
        ...SPEED_CHANGES[(index + changeIndex) % SPEED_CHANGES.length],
      })),
    };
  }).filter(Boolean) as LatestContribution[];
};

export default function LatestContributions() {
  const { t, i18n } = useTranslation();
  const language = i18n.language as string;
  const [data, setData] = useState<LatestContribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(TOTAL_ENTRIES / PAGE_SIZE);

  const fetchPage = (page: number) => {
    setLoading(true);
    const timer = setTimeout(() => {
      setData(generateLatestContributionsPage(page, PAGE_SIZE));
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  };

  // Simulate an asynchronous data fetch for the current page only.
  useEffect(() => {
    const cleanup = fetchPage(currentPage);
    return cleanup;
  }, [currentPage]);

  const formatTimestamp = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return "n/a";
    }
    return date.toLocaleString(language, {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const changesItemKey = (index: number) => `latest-contributions-${index}`;

  if (loading) {
    return (
      <div className="text-muted">
        {t("statistics.latestContributors.loading")}
      </div>
    );
  }

  const from = (currentPage - 1) * PAGE_SIZE + 1;
  const to = Math.min(currentPage * PAGE_SIZE, TOTAL_ENTRIES);

  return (
    <>
      <p className="small text-muted mb-2">
        {t("pagination.showing", {
          from,
          to,
          total: TOTAL_ENTRIES,
        })}
      </p>
      <Accordion>
        {data.map((contribution, index) => (
          <Accordion.Item
            eventKey={changesItemKey(index)}
            key={contribution.timestamp + contribution.username}
          >
            <Accordion.Header>
              <span className="fw-bold">
                {formatTimestamp(contribution.timestamp)} -{" "}
                {contribution.username}
              </span>
            </Accordion.Header>
            <Accordion.Body>
              {contribution.comment && (
                <p className="text-muted small mb-3">{contribution.comment}</p>
              )}
              <table className="table table-sm table-borderless mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="text-start" style={{ width: "30%" }}>
                      {t("statistics.latestContributors.wayId")}
                    </th>
                    <th className="text-start" style={{ width: "35%" }}>
                      {t("statistics.latestContributors.oldMaxspeed")}
                    </th>
                    <th className="text-start" style={{ width: "35%" }}>
                      {t("statistics.latestContributors.newMaxspeed")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {contribution.changes.map((change) => (
                    <tr key={change.way_id}>
                      <td>{change.way_id}</td>
                      <td>{change.old_maxspeed}</td>
                      <td>{change.new_maxspeed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Accordion.Body>
          </Accordion.Item>
        ))}
      </Accordion>
      <Pagination className="mt-3 d-flex justify-content-center" size="sm">
        <Pagination.First
          onClick={() => setCurrentPage(1)}
          disabled={currentPage === 1}
        >
          {t("pagination.first")}
        </Pagination.First>
        <Pagination.Prev
          onClick={() => setCurrentPage(currentPage - 1)}
          disabled={currentPage === 1}
        >
          {t("pagination.prev")}
        </Pagination.Prev>
        {getVisiblePages(currentPage, totalPages).map((page, i) => {
          if (page === "...") {
            return <Pagination.Ellipsis key={`ellipsis-${i}`} />;
          }
          return (
            <Pagination.Item
              key={`page-${page}`}
              active={currentPage === page}
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </Pagination.Item>
          );
        })}
        <Pagination.Next
          onClick={() => setCurrentPage(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          {t("pagination.next")}
        </Pagination.Next>
        <Pagination.Last
          onClick={() => setCurrentPage(totalPages)}
          disabled={currentPage === totalPages}
        >
          {t("pagination.last")}
        </Pagination.Last>
      </Pagination>
    </>
  );
}
