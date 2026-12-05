# Verification

## Setup

Document the working directory, required tools and versions, and exact setup commands. Include any required shell, services, test data, and environment variable names.

## Automated checks

Give the exact commands to run from the documented directory and note any extra prerequisites. Mark unavailable or inapplicable checks as such.

- **Focused tests** with an example of how to select an affected test or suite.
- **Broader checks** such as the full test suite, lint, or build, as applicable.

Regression tests should check observable behavior through the affected interface. When practical, confirm that the test reproduces the reported failure before the fix and passes afterward.

## Manual checks

For behavior that needs manual verification, give the starting state, steps, and expected result.
