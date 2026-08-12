# Arquitectura — Mi Polen

## 1. Objetivo

Web app/PWA que calcula un nivel de riesgo personalizado a partir de:

1. ubicación del usuario;
2. pólenes a los que declara sensibilidad;
3. nivel de sensibilidad por alérgeno;
4. concentración prevista por el proveedor;
5. umbral personal para alertas.

El índice mostrado es de producto, no clínico.

## 2. Arquitectura lógica

```text
[Browser / PWA]
    |
    | HTTPS
    v
[Next.js App Router]
    |
    +--> /api/pollen --------> [PollenProvider interface]
    |                              |
    |                              +--> Open-Meteo / CAMS (MVP)
    |                              +--> Google Pollen API (futuro)
    |
    +--> auth/profile (fase 2) --> [Supabase Auth + Postgres]
    |
    +--> scheduled alert worker --> [Web Push / Email] (fase 2)
```

## 3. Decisiones

- **Next.js App Router + TypeScript**: UI y API en un solo despliegue.
- **Route Handler como BFF**: el navegador no queda acoplado a Open-Meteo.
- **Perfil local en MVP**: permite ejecutar la app inmediatamente sin credenciales.
- **Supabase en fase autenticada**: Auth, PostgreSQL, RLS y persistencia.
- **Proveedor intercambiable**: las claves de polen se normalizan en `lib/pollen.ts`.
- **Heurística centralizada**: cambiar umbrales no exige tocar componentes.

## 4. Flujo de datos

1. El navegador obtiene GPS o usa una ubicación guardada.
2. `GET /api/pollen` valida coordenadas.
3. El backend consulta Open-Meteo/CAMS.
4. La respuesta se normaliza en series horarias.
5. Cliente agrupa por día y obtiene el máximo diario.
6. Para cada alergia activa se aplica sensibilidad.
7. El riesgo general es el mayor de los riesgos personales.
8. La UI muestra hoy + 5 días.

## 5. Evolución

### Fase 2
- Login por magic link.
- Guardado de perfil en Supabase.
- Service Worker + Web Push.
- Cron cada 1–3 h que busca cruces de umbral.
- Dedupe de alertas.
- Geocodificación por nombre de ciudad.

### Fase 3
- Segundo proveedor (Google Pollen).
- Especies adicionales.
- Historial de síntomas opcional.
- Calibración del índice basada en respuesta individual.
- Aplicación móvil mediante PWA instalada o wrapper nativo.

## 6. Seguridad

- No exponer service-role keys al navegador.
- Validación server-side de coordenadas.
- RLS por `auth.uid()`.
- Rate limiting en `/api/pollen` antes de producción pública.
- Minimizar datos de salud: guardar solo alérgenos/sensibilidad necesarios.
- Consentimiento explícito para notificaciones y geolocalización.
