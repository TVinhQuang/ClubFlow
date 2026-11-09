# Screenshot evidence

The final nine full-page screenshots show the three PA2 main-flow pages at 360px, 768px and 1280px **with JavaScript disabled**, recaptured by OpenAI Codex during the 9 November 2026 final integration review. Earlier captures remain only in Git history.

| Page | 360px | 768px | 1280px |
| --- | --- | --- | --- |
| index.html | [index-360.png](index-360.png) | [index-768.png](index-768.png) | [index-1280.png](index-1280.png) |
| applications.html | [applications-360.png](applications-360.png) | [applications-768.png](applications-768.png) | [applications-1280.png](applications-1280.png) |
| schedule.html | [schedule-360.png](schedule-360.png) | [schedule-768.png](schedule-768.png) | [schedule-1280.png](schedule-1280.png) |

Method: headless Google Chrome driven by temporary Playwright tooling outside this repository; direct file:// opening, JavaScript disabled at browser-context creation, exact CSS viewport width, deviceScaleFactor 1, 900px viewport height, local fonts ready, reduced motion, fullPage screenshot. Every measured document scrollWidth equals its viewport width. No image cropping is used for final evidence. The designated application/schedule table wrapper may scroll internally; its later columns are not page overflow. On phones schedule rows become labeled cards. Header navigation remains expanded without JavaScript.

[capture-manifest.json](capture-manifest.json) records capture time, browser version, dimensions and SHA-256 for each HTML/image. Browser checks are in [../checks/browser-audit.json](../checks/browser-audit.json); verification scope is in [../checks/FINAL_REVIEW.md](../checks/FINAL_REVIEW.md). QA thumbnails/crops are temporary inspection aids and are excluded from submission.
