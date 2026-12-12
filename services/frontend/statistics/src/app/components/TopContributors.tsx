"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Table } from "react-bootstrap";

type TopContributor = {
  username: string;
  contributions: number;
};

// Placeholder data until a real statistics data source is wired up.
const MOCK_TOP_CONTRIBUTORS: TopContributor[] = [
  { username: "alice", contributions: 142 },
  { username: "bob", contributions: 98 },
  { username: "charlie", contributions: 76 },
  { username: "diana", contributions: 61 },
  { username: "eloise", contributions: 48 },
];

export default function TopContributors() {
  const { t } = useTranslation();
  const [data, setData] = useState<TopContributor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate an asynchronous data fetch (placeholder data).
    const timer = setTimeout(() => {
      setData(MOCK_TOP_CONTRIBUTORS);
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="text-muted">
        {t("statistics.topContributors.loading")}
      </div>
    );
  }

  return (
    <Table striped bordered hover size="sm">
      <thead>
        <tr>
          <th>{t("statistics.topContributors.username")}</th>
          <th style={{ width: "30%", textAlign: "end" }}>
            {t("statistics.topContributors.contributions")}
          </th>
        </tr>
      </thead>
      <tbody>
        {data.map((contributor) => (
          <tr key={contributor.username}>
            <td>{contributor.username}</td>
            <td
              style={{
                width: "30%",
                textAlign: "end",
              }}
            >
              {contributor.contributions.toLocaleString()}
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
