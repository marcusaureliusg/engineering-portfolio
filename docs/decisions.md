# Technical decision log

Record choices future contributors will need to understand, such as a change to a public interface, a data boundary, or a compatibility commitment.

## 2026-11-30 — Short overview and dedicated views

The earlier single-page presentation asked readers to cover too much detail before they understood the work. The v9 layout presented selected results and project summaries up front, with hash-based views for the case studies, leadership, and tooling. The 2026-12-05 static navigation decision replaces those views with separate pages.

## 2026-11-30 — Synthetic demos and production evidence

The demos use independently written examples and synthetic data. Case studies attribute each production measurement to the specific workflow observed. Keep those boundaries visible wherever the site presents timings, simulations, or algorithms, and review publication claims with the author.

## 2026-11-30 — Repository guidance and checks

Keep the starter's project instructions, review skill, architecture notes, and verification guide. The portfolio adds a Node test suite that runs independently of coding assistants. The publication copy makes no productivity claim about AI-assisted development.

## 2026-11-30 — Two modernization efforts and a separate editor investigation

The platform case study distinguishes the move from jQuery-based rendering to React in customers' running applications from the new React browser client for application authors. The desktop authoring tool is being phased out. The exact profiling data, implementation details, and scope of the runtime migration still need confirmation before making broader claims.

The live web-editor preview was part of the desktop authoring tool. Investigation identified a backend threading issue, and a backend fix reduced one observed loading path from about four minutes to about ten seconds. Keep that measurement attributed to the backend fix. Confirm the exact thread, process, and ownership of the fix before adding those details.

## 2026-12-05 — Portfolio v9 source import

The v9 import kept one copy of each source file and placed the Node suite under `tests/`. Repository guidance and project-specific notes live in the existing starter document locations.

## 2026-12-05 — Static pages and native navigation

Give each case study, the leadership page, and the tooling page its own HTML document. Use relative links to keep local previews and static hosting simple. The shared stylesheet and small repeated header and footer keep the site usable without a build step. Each demo runs on its own page, and fresh loads reset its temporary state. Revisit shared templates if the common markup starts to drift.
