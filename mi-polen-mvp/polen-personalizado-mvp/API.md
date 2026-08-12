# API

## Implementada en MVP

### GET `/api/health`

Respuesta:

```json
{
  "ok": true,
  "service": "polen-personalizado",
  "timestamp": "ISO-8601"
}
```

### GET `/api/pollen?lat=42.8125&lon=-1.6458&days=5`

Valida coordenadas y actúa como Backend-for-Frontend sobre el proveedor.

Query:
- `lat`: -90..90
- `lon`: -180..180
- `days`: 1..7

Respuesta: serie horaria con:
- `alder_pollen`
- `birch_pollen`
- `grass_pollen`
- `mugwort_pollen`
- `olive_pollen`
- `ragweed_pollen`

## Contrato de fase autenticada

### GET `/api/me`
Devuelve perfil, ubicación y preferencias.

### PATCH `/api/me`
Actualiza ubicación, timezone y umbral general.

### GET `/api/me/allergies`
Lista alergias.

### PUT `/api/me/allergies`
Upsert de sensibilidades.

### POST `/api/push/subscribe`
Guarda una suscripción Web Push.

### DELETE `/api/push/subscribe`
Desactiva una suscripción.

### GET `/api/alerts`
Historial de alertas emitidas.

### POST `/api/internal/evaluate-alerts`
Endpoint protegido para cron/worker. Evalúa usuarios, previsión y deduplicación.
