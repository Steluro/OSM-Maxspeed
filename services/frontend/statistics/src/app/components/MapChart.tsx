"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import "./MapChart.css";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import { Button, Spinner } from "react-bootstrap";

type AreaStats = {
  highways: number;
  maxspeed: number;
};

// Mock data: number of highways and maxspeed per French region (mock data)
// until a real statistics data source is wired up.
const MOCK_REGION_DATA: Record<string, AreaStats> = {
  "Auvergne-Rhône-Alpes": { highways: 850, maxspeed: 420 },
  "Bourgogne-Franche-Comté": { highways: 420, maxspeed: 310 },
  Bretagne: { highways: 310, maxspeed: 280 },
  "Centre-Val de Loire": { highways: 280, maxspeed: 250 },
  Corse: { highways: 900, maxspeed: 120 },
  "Grand Est": { highways: 560, maxspeed: 390 },
  "Hauts-de-France": { highways: 490, maxspeed: 340 },
  "Île-de-France": { highways: 1200, maxspeed: 610 },
  Normandie: { highways: 340, maxspeed: 290 },
  "Nouvelle-Aquitaine": { highways: 610, maxspeed: 470 },
  Occitanie: { highways: 580, maxspeed: 440 },
  "Pays de la Loire": { highways: 390, maxspeed: 310 },
  "Provence-Alpes-Côte d'Azur": { highways: 470, maxspeed: 360 },
};

// Mock data: number of highways and maxspeed per French department (mock data)
// until a real statistics data source is wired up.
// Keyed by region, then by department name.
const MOCK_DEPARTMENTS_DATA: Record<string, Record<string, AreaStats>> = {
  "Auvergne-Rhône-Alpes": {
    Ain: { highways: 60, maxspeed: 35 },
    Allier: { highways: 45, maxspeed: 20 },
    Ardèche: { highways: 35, maxspeed: 15 },
    Cantal: { highways: 25, maxspeed: 10 },
    Drôme: { highways: 55, maxspeed: 25 },
    Isère: { highways: 70, maxspeed: 40 },
    Loire: { highways: 50, maxspeed: 22 },
    "Haute-Loire": { highways: 30, maxspeed: 12 },
    "Puy-de-Dôme": { highways: 55, maxspeed: 28 },
    Rhône: { highways: 90, maxspeed: 55 },
    Savoie: { highways: 40, maxspeed: 18 },
    "Haute-Savoie": { highways: 45, maxspeed: 22 },
  },
  "Bourgogne-Franche-Comté": {
    "Côte-d'Or": { highways: 50, maxspeed: 35 },
    Doubs: { highways: 45, maxspeed: 30 },
    Jura: { highways: 30, maxspeed: 22 },
    Nièvre: { highways: 25, maxspeed: 18 },
    "Haute-Saône": { highways: 35, maxspeed: 25 },
    "Saône-et-Loire": { highways: 45, maxspeed: 32 },
    Yonne: { highways: 30, maxspeed: 20 },
    "Territoire de Belfort": { highways: 15, maxspeed: 10 },
  },
  Bretagne: {
    "Côtes-d'Armor": { highways: 80, maxspeed: 72 },
    Finistère: { highways: 85, maxspeed: 78 },
    "Ille-et-Vilaine": { highways: 75, maxspeed: 70 },
    Morbihan: { highways: 70, maxspeed: 60 },
  },
  "Centre-Val de Loire": {
    Cher: { highways: 45, maxspeed: 40 },
    "Eure-et-Loir": { highways: 50, maxspeed: 45 },
    Indre: { highways: 40, maxspeed: 35 },
    "Indre-et-Loire": { highways: 55, maxspeed: 50 },
    "Loir-et-Cher": { highways: 40, maxspeed: 35 },
    Loiret: { highways: 50, maxspeed: 45 },
  },
  Corse: {
    "Corse-du-Sud": { highways: 450, maxspeed: 60 },
    "Haute-Corse": { highways: 450, maxspeed: 60 },
  },
  "Grand Est": {
    Ardennes: { highways: 30, maxspeed: 20 },
    Aube: { highways: 35, maxspeed: 25 },
    Marne: { highways: 45, maxspeed: 32 },
    "Haute-Marne": { highways: 25, maxspeed: 18 },
    "Meurthe-et-Moselle": { highways: 50, maxspeed: 35 },
    Meuse: { highways: 25, maxspeed: 18 },
    Moselle: { highways: 60, maxspeed: 45 },
    "Bas-Rhin": { highways: 70, maxspeed: 55 },
    "Haut-Rhin": { highways: 65, maxspeed: 50 },
    Vosges: { highways: 35, maxspeed: 25 },
  },
  "Hauts-de-France": {
    Aisne: { highways: 40, maxspeed: 25 },
    Nord: { highways: 100, maxspeed: 70 },
    Oise: { highways: 50, maxspeed: 35 },
    "Pas-de-Calais": { highways: 70, maxspeed: 48 },
    Somme: { highways: 55, maxspeed: 38 },
  },
  "Île-de-France": {
    Paris: { highways: 50, maxspeed: 25 },
    "Seine-et-Marne": { highways: 120, maxspeed: 60 },
    Yvelines: { highways: 90, maxspeed: 50 },
    Essonne: { highways: 70, maxspeed: 35 },
    "Hauts-de-Seine": { highways: 60, maxspeed: 30 },
    "Seine-Saint-Denis": { highways: 80, maxspeed: 40 },
    "Val-de-Marne": { highways: 75, maxspeed: 40 },
    "Val-d'Oise": { highways: 65, maxspeed: 35 },
  },
  Normandie: {
    Calvados: { highways: 70, maxspeed: 60 },
    Eure: { highways: 60, maxspeed: 50 },
    Manche: { highways: 75, maxspeed: 65 },
    Orne: { highways: 50, maxspeed: 42 },
    "Seine-Maritime": { highways: 85, maxspeed: 73 },
  },
  "Nouvelle-Aquitaine": {
    Charente: { highways: 40, maxspeed: 30 },
    "Charente-Maritime": { highways: 55, maxspeed: 42 },
    Corrèze: { highways: 35, maxspeed: 28 },
    Creuse: { highways: 25, maxspeed: 20 },
    Dordogne: { highways: 45, maxspeed: 35 },
    Gironde: { highways: 80, maxspeed: 65 },
    "Haute-Vienne": { highways: 35, maxspeed: 28 },
    Landes: { highways: 45, maxspeed: 35 },
    "Lot-et-Garonne": { highways: 40, maxspeed: 30 },
    "Pyrénées-Atlantiques": { highways: 55, maxspeed: 45 },
    "Deux-Sèvres": { highways: 40, maxspeed: 32 },
    Vienne: { highways: 45, maxspeed: 35 },
  },
  Occitanie: {
    Ariège: { highways: 30, maxspeed: 22 },
    Aude: { highways: 40, maxspeed: 30 },
    Aveyron: { highways: 45, maxspeed: 35 },
    Gard: { highways: 55, maxspeed: 42 },
    "Haute-Garonne": { highways: 70, maxspeed: 55 },
    Gers: { highways: 25, maxspeed: 18 },
    Lot: { highways: 35, maxspeed: 26 },
    Hérault: { highways: 60, maxspeed: 48 },
    "Hautes-Pyrénées": { highways: 30, maxspeed: 22 },
    "Pyrénées-Orientales": { highways: 45, maxspeed: 35 },
    Tarn: { highways: 40, maxspeed: 30 },
    "Tarn-et-Garonne": { highways: 35, maxspeed: 26 },
  },
  "Pays de la Loire": {
    "Loire-Atlantique": { highways: 80, maxspeed: 65 },
    "Maine-et-Loire": { highways: 70, maxspeed: 55 },
    Mayenne: { highways: 40, maxspeed: 30 },
    Sarthe: { highways: 60, maxspeed: 45 },
    Vendée: { highways: 60, maxspeed: 45 },
  },
  "Provence-Alpes-Côte d'Azur": {
    "Alpes-de-Haute-Provence": { highways: 30, maxspeed: 22 },
    "Hautes-Alpes": { highways: 25, maxspeed: 18 },
    "Alpes-Maritimes": { highways: 60, maxspeed: 45 },
    "Bouches-du-Rhône": { highways: 90, maxspeed: 70 },
    Var: { highways: 60, maxspeed: 45 },
    Vaucluse: { highways: 40, maxspeed: 30 },
  },
};

// Color scale based on the percentage of highways with a maxspeed tag
// Red (low compliance) → Green (high compliance)
const getColor = (percentage: number): string => {
  if (percentage >= 80) return "#1a9850"; // green
  if (percentage >= 60) return "#91cf60"; // light green
  if (percentage >= 40) return "#fee08b"; // yellow
  if (percentage >= 20) return "#fc8d59"; // orange
  if (percentage >= 0) return "#d73027"; // red
  return "#bbb";
};

const REGIONS_GEO_URL =
  "https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/regions.geojson";
const DEPARTMENTS_GEO_URL =
  "https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements.geojson";

// Per-region map center ([longitude, latitude]) and zoom scale for the
// department-level view, so each region's departments are well framed.
type RegionViewConfig = {
  center: [number, number];
  scale: number;
};

const REGION_VIEW_CONFIG: Record<string, RegionViewConfig> = {
  "Auvergne-Rhône-Alpes": { center: [4.5, 45.5], scale: 7000 },
  "Bourgogne-Franche-Comté": { center: [5.0, 47.0], scale: 8500 },
  Bretagne: { center: [-3.0, 48.2], scale: 9000 },
  "Centre-Val de Loire": { center: [1.5, 47.5], scale: 8500 },
  Corse: { center: [9.0, 42.0], scale: 10000 },
  "Grand Est": { center: [6.0, 48.5], scale: 7200 },
  "Hauts-de-France": { center: [3.0, 50.0], scale: 8000 },
  "Île-de-France": { center: [2.35, 48.65], scale: 11500 },
  Normandie: { center: [0.0, 49.0], scale: 9000 },
  "Nouvelle-Aquitaine": { center: [0.3, 45.0], scale: 5000 },
  Occitanie: { center: [2.5, 43.5], scale: 7000 },
  "Pays de la Loire": { center: [-0.7, 47.2], scale: 8500 },
  "Provence-Alpes-Côte d'Azur": { center: [6.0, 43.95], scale: 8500 },
};

export default function MapChart() {
  const { t } = useTranslation();
  const [hoveredArea, setHoveredArea] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [data, setData] = useState<Record<string, AreaStats>>({});
  const [loading, setLoading] = useState(true);

  // Simulate an asynchronous data fetch (placeholder data).
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setData(
        selectedRegion
          ? MOCK_DEPARTMENTS_DATA[selectedRegion]
          : MOCK_REGION_DATA,
      );
      setLoading(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, [selectedRegion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    setTooltipPos({ x: e.clientX, y: e.clientY });
  };

  const hoveredStats = hoveredArea ? data[hoveredArea] : null;
  const hoveredPct =
    hoveredStats && hoveredStats.highways > 0
      ? (hoveredStats.maxspeed / hoveredStats.highways) * 100
      : -1;

  return (
    <div className="map-container" onMouseMove={handleMouseMove}>
      <h2 className="stat-title">{t("statistics.chart.map.title")}</h2>
      {selectedRegion && (
        <Button
          className="back-button"
          variant="outline-primary"
          size="sm"
          onClick={() => setSelectedRegion(null)}
        >
          {t("statistics.chart.back")}
        </Button>
      )}
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{
          center: REGION_VIEW_CONFIG[selectedRegion ?? ""]?.center ?? [
            2.21, 46.21,
          ],
          scale: REGION_VIEW_CONFIG[selectedRegion ?? ""]?.scale ?? 3000,
        }}
      >
        <Geographies
          geography={selectedRegion ? DEPARTMENTS_GEO_URL : REGIONS_GEO_URL}
        >
          {({ geographies }) => {
            /* We order geographies to display the hovered one on top to avoid clipping */
            const ordered = [...geographies].sort(
              (a, b) =>
                Number(
                  ((a.properties as { nom?: string }).nom ?? "") ===
                    hoveredArea,
                ) -
                Number(
                  ((b.properties as { nom?: string }).nom ?? "") ===
                    hoveredArea,
                ),
            );
            return ordered.map((geo) => {
              const areaName =
                (geo.properties as { nom?: string }).nom || "n/a";
              const stats = data[areaName];
              const highways = stats?.highways ?? -1;
              const maxspeed = stats?.maxspeed ?? -1;
              const percentage =
                highways > 0 ? (maxspeed / highways) * 100 : -1;
              console.log(stats);
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={getColor(percentage)}
                  className={stats ? "map-area" : ""}
                  onMouseEnter={() => {
                    if (stats) setHoveredArea(areaName);
                  }}
                  onMouseLeave={() => {
                    if (stats) setHoveredArea(null);
                  }}
                  onClick={() => {
                    if (!selectedRegion) setSelectedRegion(areaName);
                  }}
                />
              );
            });
          }}
        </Geographies>
      </ComposableMap>
      {loading && (
        <div className="map-loading-overlay">
          <Spinner animation="border" className="text-primary" />
        </div>
      )}
      {hoveredArea && hoveredStats && hoveredPct >= 0 && (
        <div
          className="stat-tooltip"
          style={{
            position: "fixed",
            left: tooltipPos.x + 12,
            top: tooltipPos.y + 12,
          }}
        >
          <div className="stat-tooltip-label">{hoveredArea}</div>
          <div className="stat-tooltip-value">{hoveredPct.toFixed(1)}%</div>
        </div>
      )}
      <div className="map-label">
        {selectedRegion || t("statistics.chart.france")}
      </div>
    </div>
  );
}
