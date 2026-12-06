# Seguridad

Este proyecto analiza webs ajenas, así que la confianza importa.

## Reportar una vulnerabilidad

No abras un issue público.

1. Abre un aviso privado en:
   `https://github.com/Kazragore34/rgpd-scan/security/advisories/new`
2. O escribe a: `[[PENDIENTE: email de contacto]]`

Incluye: versión, sistema operativo, comando ejecutado, salida y el impacto que
crees que tiene.

## Compromiso

- Respuesta inicial en 72 h.
- Si el fallo es real, parche y aviso público coordinado.
- No se aceptan informes generados automáticamente sin reproducción.

## Alcance

- Ejecución de código arbitrario a través de un HTML malicioso escaneado.
- SSRF inesperado en `--target` con URL.
- Fuga de datos locales al reportar.
- Suplantación del paquete en npm (typosquatting de `rgpd-scan`).

Fuera de alcance: que el escáner no detecte un problema concreto (eso es una issue
normal), y los falsos positivos.
