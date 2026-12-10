# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y
[Versionado Semántico](https://semver.org/lang/es/).

## [No publicado]

### Añadido

- Regla `noopener`: avisa (amarillo) de enlaces externos con `target="_blank"` sin `rel="noopener noreferrer"`.
- Regla `img-alt`: avisa (amarillo) de imágenes `<img>` sin atributo `alt`.
- Regla `third-party-iframes`: avisa de iframes de YouTube, Vimeo, Google Maps o Calendly cargados sin bloqueo previo al consentimiento (rojo; `youtube-nocookie.com`, amarillo).

## [0.1.0] - 2026-12-06

### Añadido

- CLI `rgpd-scan` que acepta una URL o una carpeta local.
- 8 reglas: fuentes externas, consentimiento de analítica, textos legales,
  cabeceras de seguridad, contenido mixto, secretos, recursos de terceros y
  descubrimiento (robots/sitemap).
- Salida por semáforo (🟢 🟡 🔴 ⚪) con evidencia y propuesta de arreglo.
- Salida JSON y códigos de salida para CI.
- GitHub Action compuesta (`action.yml`).
- Cero dependencias en runtime.
- Tests con `node:test` y fixtures de página correcta e incorrecta.
