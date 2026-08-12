import type { PollenKey } from "./pollen";

export type HourlyPollen = {
  time: string[];
} & Record<PollenKey, Array<number | null>>;

export type PollenApiResponse = {
  latitude: number;
  longitude: number;
  timezone: string;
  hourly: HourlyPollen;
  hourly_units?: Record<string, string>;
};

export type DailySummary = {
  date: string;
  maxima: Record<PollenKey, number>;
};
