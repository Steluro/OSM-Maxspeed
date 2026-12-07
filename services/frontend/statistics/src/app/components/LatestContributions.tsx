"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Accordion } from "react-bootstrap";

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

// Placeholder data until a real statistics data source is wired up.
const MOCK_LATEST_CONTRIBUTIONS: LatestContribution[] = [
  {
    timestamp: "2026-12-06T14:32:00Z",
    username: "alice",
    comment: "Residential area speed reduction",
    changes: [
      { way_id: "12345678", old_maxspeed: "50", new_maxspeed: "30" },
      { way_id: "12345679", old_maxspeed: "90", new_maxspeed: "70" },
    ],
  },
  {
    timestamp: "2026-12-06T10:15:00Z",
    username: "bob",
    comment: "Highway limit alignment",
    changes: [{ way_id: "87654321", old_maxspeed: "130", new_maxspeed: "110" }],
  },
  {
    timestamp: "2026-12-05T16:48:00Z",
    username: "charlie",
    comment: "School zone update",
    changes: [
      { way_id: "55554444", old_maxspeed: "80", new_maxspeed: "50" },
      { way_id: "55554445", old_maxspeed: "80", new_maxspeed: "50" },
      { way_id: "55554446", old_maxspeed: "70", new_maxspeed: "50" },
    ],
  },
];

export default function LatestContributions() {
  const { t, i18n } = useTranslation();
  const language = i18n.language as string;
  const [data, setData] = useState<LatestContribution[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate an asynchronous data fetch (placeholder data).
    const timer = setTimeout(() => {
      setData(MOCK_LATEST_CONTRIBUTIONS);
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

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

  return (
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
  );
}
