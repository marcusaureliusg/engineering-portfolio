# Project guidance

Scale the workflow to the size and risk of the change. For a small fix, keep the reasoning brief and verify the affected behavior.

1. **Understand the request.** Identify the desired outcome, scope, and observable signs of success. State assumptions that affect the work.
2. **Investigate current behavior.** Check relevant code, tests, and documentation before asking about uncertainties that could materially change the outcome or design. For substantial changes, read [README.md](README.md) and the relevant [architecture notes](docs/architecture.md). Trace affected entry points and callers as needed. For bugs, reproduce the reported symptom before editing when practical.
3. **Discuss design when the tradeoffs matter.** Before implementing a consequential change, outline the options, proposed approach, and risks. Record decisions with lasting consequences in the [decision log](docs/decisions.md).
4. **Implement the smallest coherent change.** Preserve behavior outside the requested scope. Keep sensitive information out of commits, examples, and generated artifacts.
5. **Verify the result.** Use the [verification guide](docs/verification.md). Start with checks for the changed behavior, including the original reproduction if available, then run broader checks as the risk warrants.
6. **Self-review the diff.** Compare it with the request and project conventions. Check for unintended scope changes, regressions, unnecessary complexity, and claims the verification cannot support.

Report what ran, what passed or failed, and what remains unverified.

When a workflow problem recurs, improve the relevant instruction or link if guidance changes are in scope.

For a structured review, follow the [review-change skill](.agents/skills/review-change/SKILL.md) as a Markdown checklist.
