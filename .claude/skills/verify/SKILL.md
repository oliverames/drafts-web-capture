---
name: verify
description: Run targeted local verification for drafts-web-capture changes before committing.
---

# Verify drafts-web-capture

Run targeted checks for what changed before committing or handing off.

## Steps

1. Run the project checks:
   ```bash
   npm test
npm run dry-run
   ```
2. Test both a valid capture payload and an invalid/unauthorized request against the handler.
3. Report the exact commands run, exit codes, and observed output.
