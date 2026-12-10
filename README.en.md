# rgpd-scan

[![npm version](https://img.shields.io/npm/v/rgpd-scan.svg)](https://www.npmjs.com/package/rgpd-scan)
[![license](https://img.shields.io/npm/l/rgpd-scan.svg)](./LICENSE)

Web compliance scanner for Spain/EU. Finds the mistakes that AI-generated sites make
most often: Google Fonts, analytics loaded before consent, missing legal pages,
missing security headers and leaked secrets.

Zero dependencies. No telemetry. Works on a URL or on a local `dist/` folder.

```bash
npx rgpd-scan https://yourdomain.com
```

> This tool encodes Spanish/EU rules (RGPD, LOPDGDD, LSSI-CE). The checks are
> useful anywhere, but the legal references are Spanish.

## Checks

| Rule | Detects | Severity |
|---|---|---|
| `external-fonts` | Google Fonts, Typekit, Bunny Fonts, Font Awesome via CDN | 🔴 |
| `analytics-consent` | GA/GTM, Meta Pixel, Hotjar, Clarity without consent gating | 🔴 |
| `legal-pages` | Missing legal notice, privacy, cookie or terms links | 🔴 / 🟡 |
| `security-headers` | CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy, clickjacking | 🔴 / 🟡 |
| `mixed-content` | `http://` assets on an `https://` page | 🔴 |
| `secrets` | `sk_live_`, `service_role`, GitHub tokens, AWS keys, private keys | 🔴 |
| `external-assets` | Hotlinked images and third-party scripts without SRI | 🟡 |
| `discovery` | Missing `robots.txt` and `sitemap.xml` | 🟡 |
| `noopener` | External `target="_blank"` links without `rel="noopener noreferrer"` | 🟡 |
| `img-alt` | `<img>` without an `alt` attribute (`alt=""` is fine for decorative images) | 🟡 |
| `third-party-iframes` | YouTube/Vimeo/Maps/Calendly iframes loaded without prior consent gating (`youtube-nocookie` = yellow) | 🔴 / 🟡 |

## Install

```bash
npm install -g rgpd-scan
rgpd-scan https://yourdomain.com
```

## Usage

```bash
rgpd-scan https://yourdomain.com
rgpd-scan ./dist
rgpd-scan ./dist --only=external-fonts,analytics-consent
rgpd-scan https://yourdomain.com --json
rgpd-scan ./dist --no-color --no-fail
```

Exit codes: `0` clean, `1` red findings, `2` runtime error.

## GitHub Action

```yaml
- uses: Kazragore34/rgpd-scan@v1
  with:
    target: ./dist
```

## Limitations

This is a **static heuristic scan**, not a browser:

- It does not execute JavaScript. If your consent manager injects analytics at
  runtime, the scanner sees the code but cannot prove it is blocked. Use DevTools →
  Network with cookies rejected, or a Playwright functional audit.
- It does not replace a lawyer.
- 🟡 consent findings mean "check manually", not "broken".

## License

MIT © 2026 Kazragore34
