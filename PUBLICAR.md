# PUBLICAR — runbook

Todo lo necesario para publicar `rgpd-scan`. Sigue los pasos en orden el día que
tengas token y cuenta de npm. Tiempo total: 15–20 minutos.

## 0. Requisitos

| Cosa | Cómo comprobarlo |
|---|---|
| Cuenta npm verificada y con 2FA | `npm whoami` |
| Token de GitHub con scope `repo` | github.com/settings/tokens |
| Repo `Kazragore34/rgpd-scan` creado (vacío, sin README) | github.com/new |
| Node 18+ | `node -v` |
| Tests en verde | `npm test` |

## 1. Comprobación previa

```powershell
cd "C:\IA\cosas general\rgpd-scan"
npm test
npm pack --dry-run
```

`npm pack --dry-run` debe listar `bin/`, `src/`, `action.yml`, `README.md`,
`README.en.md` y `LICENSE`. Si aparece `test/` o `.github/`, revisa el campo
`files` de `package.json`.

## 2. Subir a GitHub

```powershell
git remote add origin https://github.com/Kazragore34/rgpd-scan.git
git push -u origin main
```

Si el remoto ya existe:

```powershell
git remote set-url origin https://github.com/Kazragore34/rgpd-scan.git
git push -u origin main
```

## 3. Tag de la Action

La Action se referencia como `Kazragore34/rgpd-scan@v1`, así que el tag es
obligatorio:

```powershell
git tag v1
git push origin v1
```

> Cada vez que cambies `action.yml` o el CLI, mueve el tag:
> `git tag -f v1; git push -f origin v1`

## 4. Publicar en npm

```powershell
npm login
npm publish
```

`prepublishOnly` ejecuta los tests antes de subir. `publishConfig.access` ya está
en `public`.

Verificar:

```bash
npx rgpd-scan@latest https://example.com
```

## 5. Activar la release automática

Para que el workflow `release.yml` pueda publicar solo con hacer un tag:

1. Crea un token en npm: **Access Tokens → Generate New Token → Automation**.
2. En GitHub: **Settings → Secrets and variables → Actions → New secret**.
3. Nombre: `NPM_TOKEN`. Valor: el token.

Desde ese momento, `git tag v0.2.0 && git push origin v0.2.0` publica y crea la
release solo.

## 6. GitHub Marketplace

1. Ve a la release `v1` → **Edit**.
2. Marca **Publish this Action to the GitHub Marketplace**.
3. Categoría: *Security*. Acepta los términos.
4. Guarda.

Sin esto, la Action funciona igual, pero no aparece en el Marketplace y pierdes
la única fuente de descubrimiento real que tienen las Actions.

## 7. Verificación final

```bash
npx rgpd-scan --help
npx rgpd-scan https://tudominio.com --no-fail
```

Y en GitHub:

- [ ] CI en verde (badge del README)
- [ ] Release `v1` publicada
- [ ] Action visible en el Marketplace
- [ ] `README.en.md` enlazado desde el README
- [ ] Issues y Discussions activados

## 8. Si algo sale mal

| Problema | Solución |
|---|---|
| `402 Payment Required` | El nombre está tomado por un paquete privado. Usa `@kazragore34/rgpd-scan` |
| `403 Forbidden` | Token sin permiso de publicación o 2FA pendiente |
| `npm ERR! 409` | Versión ya publicada. Sube `version` en `package.json` |
| Quiero despublicar | `npm unpublish rgpd-scan@0.1.0` (solo < 72 h) o `npm deprecate` |
| La Action no encuentra `action.yml` | El tag `v1` no apunta al commit correcto |

## 9. Después de publicar

1. Añade el badge de descargas al README (ya está preparado).
2. Publica el anuncio (LinkedIn, Reddit, Discord de devs).
3. Abre 3–5 issues tú mismo con etiqueta `good first issue`: es lo que hace que
   otros contribuyan, y los contribuidores externos son uno de los criterios del
   programa.
