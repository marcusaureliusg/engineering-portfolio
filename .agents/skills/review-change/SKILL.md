---
name: review-change
description: Conduct a structured review of a proposed change for correctness, regressions, unnecessary complexity, and verification gaps.
---

# Review a change

1. Identify the request, review scope, and comparison baseline. Use the supplied diff or the relevant working tree, branch, or commit.
2. Compare the diff with the request for missing requirements and unintended scope changes. Check documented conventions and relevant patterns in nearby code.
3. Trace affected behavior through callers. Prioritize correctness, security, and compatibility. Flag unnecessary complexity and material performance or maintainability risks.
4. Check whether tests cover changed behavior. Run applicable checks from the [verification guide](../../../docs/verification.md) when possible and capture the results.
5. Report findings in severity order with the location, impact, and a practical fix or follow-up. Distinguish confirmed defects from suspected risks. If there are no findings, say so and identify what remains unverified.

Apply fixes only when implementation is requested.
