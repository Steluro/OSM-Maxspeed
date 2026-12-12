"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Spinner } from "react-bootstrap";
import {
  LineChart,
  Line,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
  TooltipContentProps,
} from "recharts";

import "./EvolutionChart.css";

type EvolutionPoint = {
  timestamp: number;
  highways: number;
  maxspeed: number;
};

// Mock data: evolution of highways and maxspeed over time (mock data)
// until a real statistics data source is wired up.
const MOCK_EVOLUTION_DATA: EvolutionPoint[] = [
  { timestamp: 1072915200000, highways: 1000, maxspeed: 500 },
  { timestamp: 1104537600000, highways: 1050, maxspeed: 530 },
  { timestamp: 1136160000000, highways: 1100, maxspeed: 560 },
  { timestamp: 1167609600000, highways: 1150, maxspeed: 590 },
  { timestamp: 1199145600000, highways: 1200, maxspeed: 620 },
  { timestamp: 1230768000000, highways: 1250, maxspeed: 650 },
  { timestamp: 1262304000000, highways: 1300, maxspeed: 680 },
  { timestamp: 1293840000000, highways: 1350, maxspeed: 710 },
  { timestamp: 1325376000000, highways: 1400, maxspeed: 740 },
  { timestamp: 1356998400000, highways: 1450, maxspeed: 770 },
  { timestamp: 1388534400000, highways: 1500, maxspeed: 800 },
  { timestamp: 1420070400000, highways: 1550, maxspeed: 830 },
  { timestamp: 1451606400000, highways: 1600, maxspeed: 860 },
  { timestamp: 1483228800000, highways: 1650, maxspeed: 890 },
  { timestamp: 1514764800000, highways: 1700, maxspeed: 920 },
  { timestamp: 1546300800000, highways: 1750, maxspeed: 950 },
  { timestamp: 1577836800000, highways: 1800, maxspeed: 980 },
  { timestamp: 1609459200000, highways: 1850, maxspeed: 1010 },
  { timestamp: 1640995200000, highways: 1900, maxspeed: 1040 },
  { timestamp: 1672531200000, highways: 1950, maxspeed: 1070 },
  { timestamp: 1704067200000, highways: 2000, maxspeed: 1100 },
  { timestamp: 1735689600000, highways: 2050, maxspeed: 1130 },
];

export default function EvolutionChart() {
  const { t, i18n } = useTranslation();
  const language = i18n.language as string;
  const [data, setData] = useState<EvolutionPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Simulate an asynchronous data fetch (placeholder data).
  useEffect(() => {
    const timer = setTimeout(() => {
      setData(MOCK_EVOLUTION_DATA);
      setLoading(false);
    }, 900);
    return () => clearTimeout(timer);
  }, []);

  // Mark the component as mounted once it has hydrated on the client.
  useEffect(() => {
    setMounted(true);
  }, []);

  const formatTimestamp = (value: number) => {
    return new Date(value).toLocaleDateString(language, {
      year: "numeric",
    });
  };

  return (
    <div className="evolution-container">
      <h2 className="stat-title">{t("statistics.chart.evolution.title")}</h2>
      {mounted && (
        <>
          <LineChart
            data={data}
            margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
            width="100%"
            height={400}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="timestamp"
              type="number"
              domain={["dataMin", "dataMax"]}
              tickFormatter={formatTimestamp}
              stroke="#848484"
            />
            <YAxis stroke="#848484" />
            <Tooltip
              content={({ active, coordinate, label, payload }) => {
                if (!active || !coordinate || !payload?.length) return null;
                const dateLabel =
                  typeof label === "number"
                    ? new Date(label).toLocaleDateString(language, {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                    : String(label ?? "");
                const formatValue = (value: any) =>
                  value.toLocaleString(language);

                return (
                  <div className="stat-tooltip">
                    <div className="stat-tooltip-label">{dateLabel}</div>
                    {payload.map((entry) => (
                      <div key={entry.name} className="stat-tooltip-item">
                        <span
                          className="stat-tooltip-color"
                          style={{ backgroundColor: entry.color }}
                        />
                        <span>
                          {entry.name}: {formatValue(entry.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                );
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="highways"
              stroke="var(--bs-secondary)"
              fill="var(--bs-secondary)"
              name={t("statistics.chart.highways")}
            />
            <Line
              type="monotone"
              dataKey="maxspeed"
              stroke="var(--bs-primary)"
              fill="var(--bs-primary)"
              name={t("statistics.chart.maxspeed")}
            />
          </LineChart>
          {loading && (
            <div className="evolution-loading-overlay">
              <Spinner animation="border" className="text-primary" />
            </div>
          )}
        </>
      )}
    </div>
  );
}
