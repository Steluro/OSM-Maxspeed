"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Table, Pagination } from "react-bootstrap";

type TopContributor = {
  username: string;
  contributions: number;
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

const TOTAL_ENTRIES = 1003;
const PAGE_SIZE = 20;

const MEDAL_ICONS = ["🥇", "🥈", "🥉"];

const rowStyle = (globalIndex: number) => {
  if (globalIndex === 0) {
    return { backgroundColor: "#FDE68A", fontWeight: "800" };
  }
  if (globalIndex === 1) {
    return { backgroundColor: "#E5E7EB", fontWeight: "800" };
  }
  if (globalIndex === 2) {
    return { backgroundColor: "#D9A066", fontWeight: "800" };
  }
  return undefined;
};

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
const generateTopContributorsPage = (
  page: number,
  pageSize: number,
): TopContributor[] => {
  const start = (page - 1) * pageSize;
  return Array.from({ length: pageSize }, (_, offset) => {
    const index = start + offset;
    if (index >= TOTAL_ENTRIES) {
      return null as unknown as TopContributor;
    }
    const rank = index + 1;
    return {
      username: `${USERNAMES[index % USERNAMES.length]}${rank}`,
      contributions: Math.floor(1500 * Math.pow(0.96, index)) + (index % 7),
    };
  }).filter(Boolean) as TopContributor[];
};

export default function TopContributors() {
  const { t } = useTranslation();
  const [data, setData] = useState<TopContributor[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(TOTAL_ENTRIES / PAGE_SIZE);

  const fetchPage = (page: number) => {
    setLoading(true);
    const timer = setTimeout(() => {
      setData(generateTopContributorsPage(page, PAGE_SIZE));
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  };

  // Simulate an asynchronous data fetch for the current page only.
  useEffect(() => {
    const cleanup = fetchPage(currentPage);
    return cleanup;
  }, [currentPage]);

  if (loading) {
    return (
      <div className="text-muted">
        {t("statistics.topContributors.loading")}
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
      <Table striped bordered hover size="sm">
        <thead>
          <tr>
            <th style={{ width: "5%" }}></th>
            <th>{t("statistics.topContributors.username")}</th>
            <th style={{ width: "30%", textAlign: "end" }}>
              {t("statistics.topContributors.contributions")}
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((contributor, offset) => {
            const globalIndex = (currentPage - 1) * PAGE_SIZE + offset;
            const style = rowStyle(globalIndex);
            return (
              <tr key={contributor.username}>
                <td style={style} className="text-center">
                  {globalIndex < 3 ? MEDAL_ICONS[globalIndex] : globalIndex + 1}
                </td>
                <td style={style}>{contributor.username}</td>
                <td
                  style={{
                    textAlign: "end",
                    ...style,
                  }}
                >
                  {contributor.contributions.toLocaleString()}
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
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
