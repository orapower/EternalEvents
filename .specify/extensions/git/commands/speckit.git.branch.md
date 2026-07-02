---
description: "Create a numbered git branch for the current feature"
---

# Create Git Branch

Create and check out a new git branch for the feature being specified.

## Behavior

1. Derive a 2–4 word kebab-case short name from the feature description — use the same logic as the spec directory name (action-noun format, lowercase, hyphens).
2. If `GIT_BRANCH_NAME` was explicitly provided by the user, use that value as-is (skip derivation).
3. Run the branch creation script with the short name as an argument.
4. Parse the JSON output and note `BRANCH_NAME` and `FEATURE_NUM` for reference.

## Execution

**Bash**: `.specify/extensions/git/scripts/bash/create-branch.sh "<short-name>"`

The script:
- Scans `specs/` for existing `NNN-` prefixed directories to determine the next sequential number
- Creates and checks out branch `NNN-<short-name>`
- Outputs JSON: `{"BRANCH_NAME": "NNN-<short-name>", "FEATURE_NUM": "NNN"}`

If the branch already exists, the script switches to it rather than failing.

## Example

Feature description: "I want users to be able to reset their password"
Derived short name: `password-reset`
Script call: `.specify/extensions/git/scripts/bash/create-branch.sh "password-reset"`
Output: `{"BRANCH_NAME": "005-password-reset", "FEATURE_NUM": "005"}`

## Notes

- The branch name and spec directory name are independent — they use the same number prefix but the spec directory is always created by `/speckit-specify`, not this script.
- If you want a custom branch name, pass `GIT_BRANCH_NAME="my-name"` in your request.
