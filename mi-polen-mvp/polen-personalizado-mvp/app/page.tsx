"use client";

import { useEffect, useMemo, useState } from "react";
import {
  POLLEN_KEYS,
  POLLEN_META,
  riskFor,
  riskLabel,
  type AllergyProfile,
  type PollenKey,
  type RiskLevel,
  type Sensitivity
} from "@/lib/pollen";
import { dailySummaries } from "@/lib/summarize";
import type { PollenApiResponse } from "@/lib/types";

type Coordinates = { lat: number; lon: number; label: string };

const DEFAULT_LOCATION: Coordinates = {
  lat: 42.8125,
  lon: -1.6458,
  label: "Pamplona"
};

const levelRank: Record<RiskLevel, number> = {
  low: 0,
  moderate: 1,
  high: 2,
  very_high: 3
};

function fmtDate(date: string) {
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short"
  }).format(new Date(`${date}T12:00:00`));
}

export default function Home() {
  const [location, setLocation] = useState<Coordinates>(DEFAULT_LOCATION);
  const [profile, setProfile] = useState<AllergyProfile>({
    grass_pollen: "high",
    olive_pollen: "medium"
  });
  const [threshold, setThreshold] = useState<RiskLevel>("high");
  const [data, setData] = useState<PollenApiResponse | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("mi-polen-profile-v1");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.profile) setProfile(parsed.profile);
        if (parsed.location) setLocation(parsed.location);
        if (parsed.threshold) setThreshold(parsed.threshold);
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "mi-polen-profile-v1",
      JSON.stringify({ profile, location, threshold })
    );
  }, [profile, location, threshold]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setStatus("loading");
      setError("");
      try {
        const r = await fetch(`/api/pollen?lat=${location.lat}&lon=${location.lon}&days=5`);
        if (!r.ok) throw new Error("No se pudo cargar la previsión");
        const json = await r.json();
        if (!cancelled) {
          setData(json);
          setStatus("idle");
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Error inesperado");
          setStatus("error");
        }
      }
    }
    load();
    return () => { cancelled = true; };
  }, [location.lat, location.lon]);

  const daily = useMemo(() => (data ? dailySummaries(data) : []), [data]);
  const today = daily[0];

  const selected = POLLEN_KEYS.filter(k => profile[k]);

  const todayRisks = today
    ? selected.map(key => {
        const sensitivity = profile[key] as Sensitivity;
        const value = today.maxima[key];
        return { key, value, ...riskFor(key, value, sensitivity) };
      })
    : [];

  const overall = todayRisks.reduce(
    (best, x) => (levelRank[x.level] > levelRank[best.level] ? x : best),
    { key: "grass_pollen" as PollenKey, value: 0, level: "low" as RiskLevel, score: 0 }
  );

  function setAllergy(key: PollenKey, value: string) {
    setProfile(prev => {
      const next = { ...prev };
      if (value === "none") delete next[key];
      else next[key] = value as Sensitivity;
      return next;
    });
  }

  function useMyLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      pos => setLocation({
        lat: Number(pos.coords.latitude.toFixed(4)),
        lon: Number(pos.coords.longitude.toFixed(4)),
        label: "Mi ubicación"
      }),
      () => setError("No se pudo acceder a tu ubicación. Revisa el permiso del navegador.")
    );
  }

  async function enableNotifications() {
    if (!("Notification" in window)) {
      setError("Este navegador no admite notificaciones.");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      new Notification("Mi Polen", {
        body: "Notificaciones activadas en este dispositivo."
      });
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brandMark">P</span>
          <div>
            <strong>Mi Polen</strong>
            <small>Riesgo personalizado</small>
          </div>
        </div>
        <button className="ghost" onClick={useMyLocation}>Usar mi ubicación</button>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">HOY · {location.label.toUpperCase()}</p>
          <h1>
            Tu nivel de alerta es{" "}
            <span className={`riskText ${overall.level}`}>{riskLabel(overall.level)}</span>
          </h1>
          <p className="muted">
            Calculado únicamente con los pólenes que has marcado y tu sensibilidad.
          </p>
        </div>
        <div className={`scoreRing ${overall.level}`}>
          <strong>{overall.score}</strong>
          <span>/100</span>
        </div>
      </section>

      {error && <div className="errorBox">{error}</div>}

      <div className="grid">
        <section className="panel span2">
          <div className="panelHead">
            <div>
              <p className="eyebrow">MIS ALERGIAS</p>
              <h2>Qué te afecta hoy</h2>
            </div>
            <span className="pill">{selected.length} activas</span>
          </div>

          {status === "loading" && <p className="muted">Cargando previsión…</p>}

          <div className="allergenCards">
            {todayRisks.length ? todayRisks.map(item => (
              <article key={item.key} className="allergenCard">
                <div className="allergenTop">
                  <strong>{POLLEN_META[item.key].label}</strong>
                  <span className={`badge ${item.level}`}>{riskLabel(item.level)}</span>
                </div>
                <div className="metric">
                  <strong>{Math.round(item.value)}</strong>
                  <span>granos/m³</span>
                </div>
                <div className="bar">
                  <span className={item.level} style={{ width: `${Math.max(4, item.score)}%` }} />
                </div>
                <small>Sensibilidad: {profile[item.key] === "high" ? "alta" : profile[item.key] === "medium" ? "media" : "baja"}</small>
              </article>
            )) : (
              <p className="muted">Selecciona al menos una alergia en tu perfil.</p>
            )}
          </div>
        </section>

        <aside className="panel">
          <p className="eyebrow">ALERTAS</p>
          <h2>Configura tu aviso</h2>
          <label className="field">
            Avisarme desde nivel
            <select value={threshold} onChange={e => setThreshold(e.target.value as RiskLevel)}>
              <option value="moderate">Moderado</option>
              <option value="high">Alto</option>
              <option value="very_high">Muy alto</option>
            </select>
          </label>
          <button className="primary" onClick={enableNotifications}>Activar notificaciones</button>
          <p className="fine">
            En este MVP el permiso de notificaciones es local. El envío push programado está preparado como fase de backend.
          </p>
        </aside>

        <section className="panel span2">
          <div className="panelHead">
            <div>
              <p className="eyebrow">PRÓXIMOS 5 DÍAS</p>
              <h2>Previsión personalizada</h2>
            </div>
          </div>

          <div className="forecast">
            {daily.map(day => {
              const risks = selected.map(key =>
                riskFor(key, day.maxima[key], profile[key] as Sensitivity)
              );
              const max = risks.reduce<RiskLevel>(
                (acc, r) => levelRank[r.level] > levelRank[acc] ? r.level : acc,
                "low"
              );
              return (
                <div className="forecastDay" key={day.date}>
                  <span>{fmtDate(day.date)}</span>
                  <span className={`dot ${max}`} />
                  <strong>{riskLabel(max)}</strong>
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <p className="eyebrow">UBICACIÓN</p>
          <h2>{location.label}</h2>
          <p className="coords">{location.lat}, {location.lon}</p>
          <button className="secondary" onClick={useMyLocation}>Actualizar GPS</button>
        </section>

        <section className="panel span3">
          <div className="panelHead">
            <div>
              <p className="eyebrow">PERFIL</p>
              <h2>Personaliza tus alergias</h2>
            </div>
          </div>
          <div className="profileGrid">
            {POLLEN_KEYS.map(key => (
              <label className="allergyRow" key={key}>
                <span>{POLLEN_META[key].label}</span>
                <select
                  value={profile[key] ?? "none"}
                  onChange={e => setAllergy(key, e.target.value)}
                >
                  <option value="none">No me afecta</option>
                  <option value="low">Sensibilidad baja</option>
                  <option value="medium">Sensibilidad media</option>
                  <option value="high">Sensibilidad alta</option>
                </select>
              </label>
            ))}
          </div>
          <p className="fine">
            El índice 0–100 es una heurística de producto, no una escala clínica ni un diagnóstico.
            Los umbrales están centralizados en <code>lib/pollen.ts</code> para poder sustituirlos por
            criterios regionales o validados clínicamente.
          </p>
        </section>
      </div>

      <footer>
        Datos de polen: Open‑Meteo / CAMS European Air Quality Forecast.
      </footer>
    </main>
  );
}
