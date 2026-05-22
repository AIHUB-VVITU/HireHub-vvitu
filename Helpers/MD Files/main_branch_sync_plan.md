# Main Branch Sync Plan

This note explains how to bring the feature work from the `updated` branch into the current `main` branch safely.

## 1. Current state
- `main` is the working branch used as the final integration branch.
- `updated` is the feature branch where your friend is adding new code.
- Before merging anything, make sure the current `main` worktree is clean.

## 2. Protect secrets first
- Do not keep OAuth client secrets, tenant IDs, or API keys hardcoded in source files.
- Move them to environment variables in `.env` only.
- Keep a sample file such as `.env.example` with placeholder values.
- If any secret was committed already, rotate it in the provider console.

## 3. Recommended integration flow
- Create a temporary integration branch from `main`, for example `sync/updated-into-main`.
- Bring `updated` into that branch with a merge or cherry-pick strategy.
- Prefer merge if you want the full branch history.
- Prefer cherry-pick if you only want selected feature commits.

## 4. Conflict handling
- Resolve conflicts only inside the integration branch, not directly on `main`.
- After resolving conflicts, rebuild and run the project tests.
- Check both frontend and backend imports because auth changes often touch shared helpers.

## 5. Validation steps
- Run the frontend build.
- Run the backend syntax check or test suite.
- Verify login, signup, and OAuth redirect flows for at least one student and one CDC role.

## 6. Merge back to main
- After validation passes, merge the integration branch into `main`.
- Do one final clean build on `main`.
- Tag or note the merge so future work can continue from a stable point.

## 7. Safe working rules
- Never edit both branches in the same worktree without a clear branch switch.
- Do not overwrite your friend’s feature work while syncing.
- Keep config values environment-driven so branch merges do not expose private data.

## 8. Practical command sequence
```bash
git checkout main
git pull
git checkout -b sync/updated-into-main
git merge updated
# resolve conflicts
npm run build
python -m py_compile backend/shared/core/config.py backend/shared/routes/oauth.py backend/main.py
git checkout main
git merge sync/updated-into-main
```

## 9. What to review manually
- Auth context and redirect logic.
- Backend OAuth callback and token payload.
- Role-based login and signup pages.
- Any shared config or route registration changes.

## 10. Final checklist
- No hardcoded secrets in source.
- OAuth env variables present in `.env`.
- Builds pass in frontend and backend.
- Main branch remains stable after merge.