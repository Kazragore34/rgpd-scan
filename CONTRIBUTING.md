# Contribuir

Gracias por querer aportar. Este proyecto es pequeño a propósito: **cero
dependencias en runtime**. Si una propuesta añade una dependencia, necesita una
justificación muy buena.

## Entorno

- Node.js 18 o superior.
- No hace falta `npm install`: no hay dependencias.

```bash
npm test
node bin/rgpd-scan.js test/fixtures/bad --no-color --no-fail
```

## Añadir una regla

1. Crea `src/rules/mi-regla.js`:

```js
export default {
  id: 'mi-regla',
  title: 'Título corto y claro',
  targets: ['url', 'dir'], // omite si aplica a ambos
  run(ctx) {
    return [
      {
        message: 'Qué está mal',
        evidence: 'archivo:línea o fragmento',
        severity: 'red', // 'red' | 'yellow'
        fix: 'Cómo se arregla en una línea'
      }
    ]
  }
}
```

2. Regístrala en `src/rules/index.js`.
3. Añade un fixture en `test/fixtures/` que la dispare y otro que no.
4. Añade el caso a `test/rules.test.js`.
5. Actualiza la tabla del README (español e inglés).

## Reglas de diseño

- **Sin falsos positivos cómodos.** Si no puedes demostrarlo, `severity: 'yellow'` y
  explica cómo verificarlo. Un rojo injusto destruye la confianza en la herramienta.
- **Cada hallazgo debe decir cómo se arregla.** Un aviso sin solución es ruido.
- **Nada de red en reglas que puedan ser estáticas.** Solo `headers` y `discovery`
  usan `ctx.fetchText`.
- **Español en los mensajes de cara al usuario** (el README inglés es solo puerta de
  entrada).

## Commits

Formato convencional: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.

## Antes de abrir el PR

```bash
npm test
```

Y comprueba que no has metido rutas absolutas, tokens ni datos de clientes en los
fixtures.
