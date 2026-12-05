# Architecture and boundaries

## Scope

The portfolio gives hiring teams and technical readers a short overview of Marcus Green's work, with detailed case studies and optional interactive examples. The site consists of static files and runs without a build pipeline, backend, or database.

## Entry points and boundaries

- [index.html](../index.html) contains the overview and the selected work section. [Approach and leadership](../how-i-work.html) and the [Codex template](../codex.html) have their own pages.
- The case studies live in [work/platform.html](../work/platform.html), [work/browser.html](../work/browser.html), and [work/performance.html](../work/performance.html).
- Every page uses [styles.css](../styles.css) and carries its own header, footer, and navigation links. Relative links work from local files and static hosting subdirectories.
- [boot-demo.js](../boot-demo.js) runs on the browser case study. [app.js](../app.js) and [table-demo.js](../table-demo.js) run on the performance case study. The tree uses a Worker to search synthetic nodes, and the table keeps edits in memory.
- [tests/site.test.mjs](../tests/site.test.mjs) checks page structure, navigation, assets, and selected content with Node's built-in test runner.

Demo state is generated and held in the browser. The demos are independent examples. Production measurements describe specific professional workflows, and case studies use conceptual diagrams and descriptions.

## Constraints and open questions

Navigation and case study content work without JavaScript. Demo state belongs to the page, and fresh loads start with the default state. The [verification guide](verification.md) uses local HTTP for Worker and browser interaction checks. Confirm the open questions about measurements and decision history before publication.
