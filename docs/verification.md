# Verification

## Setup

Run commands from the repository root. Use Node.js 22 or newer for the automated suite. For the browser checks, start a local server with Python 3 and open <http://127.0.0.1:8000/>.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

On Windows, use `py -3 -m http.server 8000 --bind 127.0.0.1` if Python was installed with the Windows launcher. The site has no build step or package installation.

## Automated checks

```sh
npm test
```

The suite checks page titles, headings, skip targets, navigation states, and page-specific scripts. It also checks local links and fragments, unique IDs within each page, and the distinction between production evidence and demo examples. Run `node --test tests/site.test.mjs` to invoke it directly. The [GitHub Actions workflow](../.github/workflows/ci.yml) runs `npm test` with Node.js 22 on pushes and pull requests.

## Browser interaction checks

1. With JavaScript disabled, open and reload each case study at its `work/*.html` URL. From the overview, open each case study, Approach & Leadership, and Codex template. Check the titles, headings, current navigation indicator, and Back and Forward. From a case study, Work should bring you to the overview's selected work section.
2. At narrow and wide widths, press Tab on a newly loaded page. The skip link should appear above the header. Press Enter and check that focus moves into main content. Continue tabbing to verify visible focus and the order of the links and controls.
3. Enable JavaScript and open `/work/browser.html`. In the startup example, start the simulated connection and deliver an early response. The pending stage should stay the same. Deliver the expected responses in sequence and check that the simulation reaches Ready.
4. Open `/work/performance.html` and expand the tree demo. Select one million nodes and use Expand all and Collapse all. The mounted row count should stay much lower than the logical node count when expanded. Run a Worker search and select a result to inspect the node.
5. Open the table demo. Filter by a status, select a row, edit its status, and save. Verify that the edit is reflected in the demo, then clear the edits. Check for unexpected horizontal overflow and console errors while using the demos at narrow and wide widths.

## Publication checks

- Confirm the scope of professional measurements and the alternatives considered with the author.
- Check the case studies and assets for employer-sensitive material.
- Verify project links, including the published starter template linked from the [Codex page](../codex.html).
