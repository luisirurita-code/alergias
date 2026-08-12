export const POLLEN_KEYS = [
  "alder_pollen",
  "birch_pollen",
  "grass_pollen",
  "mugwort_pollen",
  "olive_pollen",
  "ragweed_pollen"
] as const;

export type PollenKey = (typeof POLLEN_KEYS)[number];

export type Sensitivity = "low" | "medium" | "high";

export type AllergyProfile = Partial<Record<PollenKey, Sensitivity>>;

export const POLLEN_META: Record<PollenKey, { label: string; short: string }> = {
  alder_pollen: { label: "Aliso", short: "Aliso" },
  birch_pollen: { label: "Abedul", short: "Abedul" },
  grass_pollen: { label: "Gramíneas", short: "Gramíneas" },
  mugwort_pollen: { label: "Artemisa", short: "Artemisa" },
  olive_pollen: { label: "Olivo", short: "Olivo" },
  ragweed_pollen: { label: "Ambrosía", short: "Ambrosía" }
};

/**
 * Product heuristic, not a clinical scale.
 * Thresholds are intentionally centralized so they can later be replaced
 * by regional/clinical thresholds without changing the UI.
 */
export const BASE_THRESHOLDS: Record<PollenKey, [number, number, number]> = {
  alder_pollen: [10, 50, 100],
  birch_pollen: [10, 50, 100],
  grass_pollen: [10, 30, 60],
  mugwort_pollen: [10, 30, 60],
  olive_pollen: [10, 50, 100],
  ragweed_pollen: [5, 20, 50]
};

const sensitivityFactor: Record<Sensitivity, number> = {
  low: 1.4,
  medium: 1,
  high: 0.65
};

export type RiskLevel = "low" | "moderate" | "high" | "very_high";

export function riskFor(
  key: PollenKey,
  value: number,
  sensitivity: Sensitivity
): { level: RiskLevel; score: number } {
  const factor = sensitivityFactor[sensitivity];
  const [t1, t2, t3] = BASE_THRESHOLDS[key].map(v => v * factor);

  if (value < t1) return { level: "low", score: Math.min(24, Math.round((value / Math.max(t1, 1)) * 24)) };
  if (value < t2) return { level: "moderate", score: 25 + Math.round(((value - t1) / Math.max(t2 - t1, 1)) * 24) };
  if (value < t3) return { level: "high", score: 50 + Math.round(((value - t2) / Math.max(t3 - t2, 1)) * 24) };
  return { level: "very_high", score: Math.min(100, 75 + Math.round(((value - t3) / Math.max(t3, 1)) * 25)) };
}

export function riskLabel(level: RiskLevel) {
  return {
    low: "Bajo",
    moderate: "Moderado",
    high: "Alto",
    very_high: "Muy alto"
  }[level];
}
