import { POLLEN_KEYS } from "@/lib/pollen";

export const dynamic = "force-dynamic";

function isValidCoordinate(value: number, min: number, max: number) {
  return Number.isFinite(value) && value >= min && value <= max;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));
  const days = Math.min(7, Math.max(1, Number(searchParams.get("days") ?? 5)));

  if (!isValidCoordinate(lat, -90, 90) || !isValidCoordinate(lon, -180, 180)) {
    return Response.json({ error: "Coordenadas inválidas" }, { status: 400 });
  }

  const qs = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    hourly: POLLEN_KEYS.join(","),
    timezone: "auto",
    forecast_days: String(days)
  });

  const upstream = await fetch(
    `https://air-quality-api.open-meteo.com/v1/air-quality?${qs.toString()}`,
    {
      headers: { "User-Agent": "polen-personalizado-mvp/0.1" },
      next: { revalidate: 1800 }
    }
  );

  if (!upstream.ok) {
    const body = await upstream.text();
    return Response.json(
      { error: "No se pudo obtener la previsión de polen", upstream: body.slice(0, 300) },
      { status: 502 }
    );
  }

  const data = await upstream.json();

  return Response.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600"
    }
  });
}
