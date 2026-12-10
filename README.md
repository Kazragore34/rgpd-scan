# rgpd-scan

[![npm version](https://img.shields.io/npm/v/rgpd-scan.svg)](https://www.npmjs.com/package/rgpd-scan)
[![npm downloads](https://img.shields.io/npm/dm/rgpd-scan.svg)](https://www.npmjs.com/package/rgpd-scan)
[![ci](https://github.com/Kazragore34/rgpd-scan/actions/workflows/ci.yml/badge.svg)](https://github.com/Kazragore34/rgpd-scan/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/rgpd-scan.svg)](./LICENSE)
[![node](https://img.shields.io/node/v/rgpd-scan.svg)](https://nodejs.org)

[English version](./README.en.md)

Escáner de cumplimiento web para España/UE. Detecta en un comando los fallos que más
se repiten en webs hechas con IA: fuentes de Google, analítica cargada antes del
consentimiento, textos legales ausentes, cabeceras de seguridad y secretos expuestos.

Sin dependencias. Sin telemetría. Funciona sobre una URL o sobre la carpeta `dist`.

```bash
npx rgpd-scan https://tudominio.com
```

## Qué comprueba

| Regla | Qué detecta | Gravedad |
|---|---|---|
| `external-fonts` | Google Fonts, Typekit, Bunny Fonts, Font Awesome por CDN | 🔴 |
| `analytics-consent` | GA/GTM, Meta Pixel, Hotjar, Clarity sin bloqueo previo al consentimiento | 🔴 |
| `legal-pages` | Falta aviso legal, privacidad, cookies o términos | 🔴 / 🟡 |
| `security-headers` | CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy, clickjacking | 🔴 / 🟡 |
| `mixed-content` | Recursos `http://` en una página `https://` | 🔴 |
| `secrets` | `sk_live_`, `service_role`, tokens de GitHub, claves de AWS, claves privadas | 🔴 |
| `external-assets` | Imágenes hotlinkeadas y scripts externos sin SRI | 🟡 |
| `discovery` | `robots.txt` y `sitemap.xml` ausentes | 🟡 |
| `noopener` | Enlaces externos con `target="_blank"` sin `rel="noopener noreferrer"` | 🟡 |
| `img-alt` | Imágenes `<img>` sin atributo `alt` (`alt=""` vale para las decorativas) | 🟡 |
| `third-party-iframes` | Iframes de YouTube/Vimeo/Maps/Calendly sin bloqueo previo al consentimiento (`youtube-nocookie` = amarillo) | 🔴 / 🟡 |

## Instalación

```bash
npm install -g rgpd-scan
rgpd-scan https://tudominio.com
```

O sin instalar nada:

```bash
npx rgpd-scan https://tudominio.com
```

## Uso

```bash
# Una URL
rgpd-scan https://tudominio.com

# Un build local (CI, antes de desplegar)
rgpd-scan ./dist

# Solo algunas reglas
rgpd-scan ./dist --only=external-fonts,analytics-consent

# JSON para integrarlo en tu pipeline
rgpd-scan https://tudominio.com --json

# Sin colores y sin fallar el job
rgpd-scan ./dist --no-color --no-fail
```

### Códigos de salida

| Código | Significado |
|---|---|
| `0` | Sin hallazgos rojos |
| `1` | Al menos un hallazgo rojo (útil en CI) |
| `2` | Error de ejecución (URL inaccesible, carpeta vacía…) |

## Ejemplo de salida

```
  rgpd-scan 0.1.0
  Objetivo: https://tudominio.com
  Fecha: 6/12/2026, 18:40:12

  🔴 Fuentes y tipografías autoalojadas
     • Fuente servida desde un dominio externo: fonts.googleapis.com
       /index.html
       → Descarga el .woff2, guárdalo en /fonts y declara @font-face en tu CSS.

  🔴 Analítica y píxeles antes del consentimiento
     • Google Tag Manager / Analytics se carga sin atributo de bloqueo
       <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXX">
       → No inyectes el script hasta el "sí".

  🟢 Enlaces a textos legales

  Resumen: 5 verde · 1 amarillo · 2 rojo · 0 no aplica
  Veredicto: NO LISTO — hay bloqueantes en rojo
```

## GitHub Action

```yaml
name: cumplimiento
on: [push, pull_request]

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: Kazragore34/rgpd-scan@v1
        with:
          target: ./dist
```

También vale para comprobar una web ya publicada:

```yaml
      - uses: Kazragore34/rgpd-scan@v1
        with:
          target: https://tudominio.com
          fail-on-red: "true"
```

## Qué NO hace (importante)

Es un **análisis estático heurístico**, no un navegador. Por eso:

- No ejecuta JavaScript: si tu gestor de cookies inyecta Analytics en tiempo de
  ejecución, lo verá en el código pero **no puede demostrar** que no se carga.
  Para eso está DevTools → Red con las cookies rechazadas, o una auditoría funcional
  con Playwright.
- No sustituye a un abogado. Detecta señales, no valora si tu base jurídica es
  correcta.
- Los avisos `🟡` de consentimiento significan "verifícalo a mano", no "está mal".

La regla de oro que este escáner intenta hacer cumplir: **si no se puede demostrar,
no es verde.**

## Añadir una regla

Cada regla es un archivo en `src/rules/` con esta forma:

```js
export default {
  id: 'mi-regla',
  title: 'Descripción corta',
  targets: ['url', 'dir'], // opcional
  run(ctx) {
    return [
      {
        message: 'Qué está mal',
        evidence: 'archivo o fragmento',
        severity: 'red', // 'red' | 'yellow'
        fix: 'Cómo se arregla'
      }
    ]
  }
}
```

`ctx` incluye `html`, `all` (todos los archivos), `files`, `url`, `headers` y
`fetchText`. Después se registra en `src/rules/index.js`.

## Buscamos colaboradores

Hay issues abiertos marcados como
[`good first issue`](https://github.com/Kazragore34/rgpd-scan/labels/good%20first%20issue):
reglas nuevas, tests y mejoras de documentación. Si usas la herramienta en tus
proyectos y echas algo en falta, ese es exactamente el tipo de aportación que sirve.

## Contribuir

Lee [CONTRIBUTING.md](./CONTRIBUTING.md). Las contribuciones más útiles ahora mismo
son reglas nuevas y casos de prueba que reproduzcan falsos positivos.

## Seguridad

Si encuentras una vulnerabilidad, no abras un issue público: lee
[SECURITY.md](./SECURITY.md).

## Licencia

MIT © 2026 Kazragore34
