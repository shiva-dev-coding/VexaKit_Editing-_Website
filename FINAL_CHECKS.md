# VexaKit final package review

## Package and deployment configuration

- Source registry documents 101 tools: PDF 20, Images 15, Documents 16, Developer 20, Calculators 20, Video 2, Audio 8.
- The tool inventory and known browser/file-format limits are documented in `TOOL_SUPPORT.md`.
- No API key, login, backend or paid processing API is required by the documented implementation.
- GitHub Pages workflow is included at `.github/workflows/deploy.yml`; it installs dependencies, runs the production build, and publishes `dist/`.
- Vite uses relative asset paths and the app uses hash-based routes for GitHub Pages project URLs.
- The workflow passes the Pages base URL to the SEO generator.
- `node_modules/`, generated `dist/`, old deployment configs for other hosts, and stale generated assets are excluded.
- ZIP structure and JSON manifests/package metadata were checked.

## Testing status — important

The earlier source review recorded a successful TypeScript check and focused tests for the additional calculator/text utilities. In this packaging pass, a fresh `npm ci` attempt did not complete before the environment time limit. Therefore a fresh full Vitest run and production build are **not claimed as passed here**. GitHub Actions will run the clean dependency installation and production build after upload. Open the repository's Actions tab and wait for the workflow to finish successfully before treating the site as live.

The 101 registry entries are not a claim that every file format, codec, browser, device, large-file case, or advanced workflow has been exhaustively tested. See `TOOL_SUPPORT.md` for explicit limitations. Unsupported OCR, password-protected PDF operations, faithful Office layout conversion, advanced PDF editing, video transcoding/GIF conversion, and waveform editing are not included as working tools.
