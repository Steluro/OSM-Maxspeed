"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import "./MapChart.css";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";

type RegionStats = {
  highways: number;
  maxspeed: number;
};

// Sample data: number of highways and maxspeed per French region (mock data)
const regionData: Record<string, RegionStats> = {
  "Auvergne-Rhône-Alpes": { highways: 850, maxspeed: 420 },
  "Bourgogne-Franche-Comté": { highways: 420, maxspeed: 310 },
  Bretagne: { highways: 310, maxspeed: 280 },
  "Centre-Val de Loire": { highways: 280, maxspeed: 250 },
  Corse: { highways: 90, maxspeed: 120 },
  "Grand Est": { highways: 560, maxspeed: 390 },
  "Hauts-de-France": { highways: 490, maxspeed: 340 },
  "Île-de-France": { highways: 1200, maxspeed: 610 },
  Normandie: { highways: 340, maxspeed: 290 },
  "Nouvelle-Aquitaine": { highways: 610, maxspeed: 470 },
  Occitanie: { highways: 580, maxspeed: 440 },
  "Pays de la Loire": { highways: 390, maxspeed: 310 },
  "Provence-Alpes-Côte d'Azur": { highways: 470, maxspeed: 360 },
};

// Color scale based on maxspeed value
const getColor = (value: number): string => {
  if (value >= 500) return "#2c3e50";
  if (value >= 400) return "#34495e";
  if (value >= 300) return "#7f8c8d";
  if (value >= 200) return "#bdc3c7";
  return "#ecf0f1";
};

const geoUrl =
  "https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/regions.geojson";

type TooltipState = {
  x: number;
  y: number;
  regionName: string;
  highways: number;
  maxspeed: number;
} | null;

export default function MapChart() {
  const { t, i18n } = useTranslation();
  const language = i18n.language as string;
  const [tooltip, setTooltip] = useState<TooltipState>(null);

  const formatTooltipValue = (value: number) => {
    return value.toLocaleString(language);
  };

  const handleMouseEnter = (
    e: React.MouseEvent<SVGPathElement>,
    regionName: string,
    highways: number,
    maxspeed: number,
  ) => {
    setTooltip({ x: e.clientX, y: e.clientY, regionName, highways, maxspeed });
  };

  const handleMouseMove = (e: React.MouseEvent<SVGPathElement>) => {
    setTooltip((t) => (t ? { ...t, x: e.clientX, y: e.clientY } : null));
  };

  const handleMouseLeave = () => {
    setTooltip(null);
  };

  return (
    <>
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{
          center: [2.21, 46.21],
          scale: 3000,
        }}
      >
        <Geographies geography={geoUrl}>
          {({ geographies }) => {
            /* We order geographies to display the hovered one on top to avoid clipping */
            const hoveredName = tooltip?.regionName ?? null;
            const ordered = [...geographies].sort(
              (a, b) =>
                Number(
                  ((a.properties as { nom?: string }).nom ?? "") ===
                    hoveredName,
                ) -
                Number(
                  ((b.properties as { nom?: string }).nom ?? "") ===
                    hoveredName,
                ),
            );
            return ordered.map((geo) => {
              const regionName =
                (geo.properties as { nom?: string }).nom || "n/a";
              const stats = regionData[regionName];
              const highways = stats?.highways ?? -1;
              const maxspeed = stats?.maxspeed ?? -1;
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={getColor(maxspeed)}
                  className="map-region"
                  onMouseEnter={(e) =>
                    handleMouseEnter(e, regionName, highways, maxspeed)
                  }
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                />
              );
            });
          }}
        </Geographies>
      </ComposableMap>
      {tooltip && (
        <div
          className="map-tooltip"
          style={{
            right: window.innerWidth - tooltip.x + 12,
            bottom: window.innerHeight - tooltip.y + 12,
          }}
        >
          <div>
            {tooltip.regionName}:{" "}
            {tooltip.maxspeed === -1
              ? "n/a"
              : formatTooltipValue(tooltip.maxspeed)}{" "}
            {t("statistics.chart.maxspeed")}/
            {tooltip.highways === -1
              ? "n/a"
              : formatTooltipValue(tooltip.highways)}{" "}
            {t("statistics.chart.highways")}
          </div>
        </div>
      )}
    </>
  );
}
