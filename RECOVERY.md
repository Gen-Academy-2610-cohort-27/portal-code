Last checkpoint: repaired Vercel dependency metadata and verified clean npm installation
Evidence: package-lock.json uses public registry URLs, typescript-eslint 8.18.2, and zero machine-local references; npm ci, npm run check, npm run build, and git diff --check passed.
Next: publish the dependency repair to GitHub main and trigger a Vercel redeploy.
