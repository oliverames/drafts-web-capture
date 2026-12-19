---
name: verify
description: Run targeted local verification for drafts-web-capture changes. Use before committing, when asked to verify or check a change, or before handoff in drafts-web-capture (Cloudflare Worker capture endpoint for Drafts).
---

# Verify drafts-web-capture

Run targeted checks for what changed before committing or handing off.

Before opening a PR, run `bash scripts/check.sh`: it is the pre-PR gate, runs every fast check, and is what the cloud Stop hook runs.

## Steps

1. Run the project checks:
   ```bash
   npm test
   npm run dry-run
   ```
2. Test both a valid capture payload and an invalid/unauthorized request against the handler.
3. Report the exact commands run, exit codes, and observed output.
