# Marcus Green Engineering Portfolio

A static portfolio of professional engineering case studies and independent demos. The overview gives readers a quick account of the work, with deeper examples on application platforms, browser architecture, performance, and technical leadership.

## Run locally

Open [index.html](index.html) in a browser for a quick preview. To use local HTTP for the full demo checks, run this from the repository root with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

On Windows, use `py -3` in place of `python3` if Python was installed with the Windows launcher. Open <http://127.0.0.1:8000/>. The site uses plain HTML, CSS, and JavaScript and has no build step.

The [development platform](work/platform.html), [browser client](work/browser.html), and [performance investigation](work/performance.html) case studies each have a direct URL. The pages and their navigation work with JavaScript disabled. The interactive examples need JavaScript.

## Verify

Run `npm test` with Node.js 22 or newer. The [verification guide](docs/verification.md) describes the automated checks, browser steps, and publication checks.

## Project guidance

- [Architecture and boundaries](docs/architecture.md) describes the static pages, demo code, and data boundaries.
- [Technical decisions](docs/decisions.md) records design choices and the evidence behind the case studies.
- [AGENTS.md](AGENTS.md) and the [review skill](.agents/skills/review-change/SKILL.md) guide development and review.

The portfolio is a publication draft. The demos use synthetic data. Before publishing, confirm the scope of the professional measurements, check for employer-sensitive material, and choose a license.
