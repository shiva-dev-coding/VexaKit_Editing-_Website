# VexaKit

VexaKit is a browser-based collection of file, document, image, developer, calculator and media tools. It has no login, no backend file upload, no required API key and no paid processing API. Supported processing runs locally in the browser. Some media features depend on the browser's codecs and device memory.

## Publish with GitHub Pages (the intended deployment)

1. Extract this ZIP. Open the `VexaKit_Final` folder.
2. Open your GitHub repository and upload **the contents of this folder** to the repository's top level (so `package.json`, `src/`, `public/` and `.github/` are visible at the repository root). Do not upload the ZIP itself, `node_modules/`, or `dist/`.
3. Make sure the repository's default branch is named `main`. The included GitHub Actions workflow runs when you push to `main`.
4. In GitHub, open **Settings → Pages**. Under Build and deployment, choose **GitHub Actions** as the source.
5. Open the repository's **Actions** tab and wait for **Deploy VexaKit to GitHub Pages** to finish successfully. GitHub will show the published website URL in the Pages settings and deployment environment.

The workflow installs dependencies from `package-lock.json`, runs the TypeScript check and production build, then publishes the generated `dist/` folder. The Vite relative asset base and hash-based routes are configured for GitHub Pages project URLs.

## If deployment does not start

- Confirm the workflow file exists at `.github/workflows/deploy.yml` in the repository root.
- Confirm the files were uploaded to the repository root, not nested inside another folder.
- Confirm the branch is `main`, or change the branch name in the workflow to match your repository's default branch.
- In Settings → Pages, select **GitHub Actions**.
- Open Actions and read the first red failed step; it will show the actual error.

## Local development (optional)

Node.js 20 or newer is needed only if you want to run/build the project on your own computer. A regular website user does not need Node.js. From the project folder, run `npm ci`, then `npm run dev`. For checks, run `npm test`, `npm run typecheck`, and `npm run build`.

## Included capabilities and honest limitations

See [TOOL_SUPPORT.md](./TOOL_SUPPORT.md) for the current tool inventory and feature limitations. Tool behavior can vary by browser and file type. PDF text extraction is not OCR; basic Office conversions do not preserve every layout detail; the PDF optimizer is not advanced recompression; audio/video codec support depends on the browser. Unsupported advanced operations are not silently represented as successful conversions.

## Privacy and security

Selected files are processed in the browser for the implemented workflows and are not uploaded to a VexaKit backend. No browser application can promise perfect security. See [SECURITY.md](./SECURITY.md). GitHub Pages does not allow this repository to set custom HTTP response headers, so the header policies in other hosting configurations do not apply there.

## Device support

The interface is responsive for desktop, tablet and mobile. Smart TV browser behavior, PWA installation, codecs and offline availability vary by device and browser; they are not guaranteed on every TV or platform.
