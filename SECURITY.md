# Security

VexaKit is a static, browser-only application. It has no account system,
backend, file-upload endpoint, analytics, or third-party processing service.
Selected files are handled in the browser and are not written to persistent
application storage. This reduces exposure but does not make the application
or the browser sandbox risk-free.

## Current safeguards

- File tools check file type, filename extension, file signatures where
  practical, per-file size, and aggregate selection size before processing.
- Image dimensions and PDF rasterization page counts are capped.
- Uploaded files are never executed. Markdown preview renders React text
  elements rather than inserting user-provided HTML.
- The regex tester runs in a short-lived Web Worker with input limits and a
  timeout.
- Blob URLs and media processing resources are released after use.
- PWA caching is limited to same-origin application navigations and static
  assets; requests with authorization or range headers and private/no-store
  responses are not cached.
- Service-worker updates wait for user confirmation before replacing the
  active worker and clearing the previous application cache.
- Production dependency checks are run with `npm audit`.

## Deployment requirements

Deploy only over HTTPS. Cloudflare Pages, Netlify, and Vercel configurations
are included for Content Security Policy and other security headers. GitHub
Pages does not let a repository configure arbitrary response headers; use a
host with header support if those headers are required. HSTS is effective only
when the site is served over HTTPS.

The Content Security Policy permits inline styles because a few interactive
visuals use computed style attributes. Inline scripts and `eval()` are not
enabled. Review this policy whenever new browser resources or processing
libraries are added.

## Reporting a concern

Do not include private documents or personal information in a report. If this
project is hosted in a repository with GitHub private vulnerability reporting
enabled, use that channel. Otherwise, contact the project maintainer privately
before publishing details. No dedicated security response address is
configured by this static site.

No client-side website can guarantee complete protection against every
malicious file, browser flaw, or deployment misconfiguration. Keep browsers
and dependencies updated and do not process files you do not trust.
