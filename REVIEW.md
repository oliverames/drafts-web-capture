# Review instructions

Failure in this repo means broken Cloudflare Worker capture endpoint, leaking auth tokens/secrets, or failing `wrangler deploy --dry-run`. Those are always Important.

- Every claim about behavior needs a file path and line number as evidence.
- If a bug is part of a pattern, name the pattern so every call site gets fixed.
- Verify auth/token handling and malformed-request rejection paths on every worker route.
- Skip lockfiles and anything `npm test` or `wrangler deploy --dry-run` already checks.
- Style and naming are a Nit. Report five of those at most.
