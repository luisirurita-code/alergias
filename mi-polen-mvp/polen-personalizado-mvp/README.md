# Mi Polen — MVP escalable

Aplicación web para consultar niveles de polen en función de las alergias y sensibilidad de cada usuario.

## Qué funciona ya

- Geolocalización del navegador.
- Ubicación inicial configurable.
- Datos reales vía Open-Meteo/CAMS.
- 6 tipos de polen.
- Sensibilidad baja/media/alta por alérgeno.
- Índice personal 0–100.
- Estado Bajo / Moderado / Alto / Muy alto.
- Previsión de 5 días.
- Preferencias persistentes en localStorage.
- Solicitud de permiso de notificaciones.
- API BFF propia.
- Responsive móvil/escritorio.
- SQL preparado para Supabase con RLS.

## Ejecutar

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

No requiere `.env` para el MVP.

## Estructura

```text
polen-personalizado-mvp/
├─ app/
│  ├─ api/
│  │  ├─ health/route.ts
│  │  └─ pollen/route.ts
│  ├─ globals.css
│  ├─ layout.tsx
│  └─ page.tsx
├─ database/
│  └─ schema.sql
├─ lib/
│  ├─ pollen.ts
│  ├─ summarize.ts
│  └─ types.ts
├─ .env.example
├─ API.md
├─ ARCHITECTURE.md
├─ next.config.ts
├─ package.json
├─ tsconfig.json
└─ README.md
```

## Importante

Los niveles personalizados son una **heurística de producto**, no un diagnóstico ni una recomendación médica. Los umbrales se encuentran en `lib/pollen.ts` y deben validarse o sustituirse antes de comunicar el índice como criterio clínico.

## Producción

Antes de publicación comercial:
1. revisar licencia/plan del proveedor de datos;
2. añadir autenticación;
3. almacenar perfil en base de datos;
4. implementar Web Push real con service worker y worker programado;
5. rate limiting;
6. logging/monitorización;
7. política de privacidad y consentimiento de datos.
