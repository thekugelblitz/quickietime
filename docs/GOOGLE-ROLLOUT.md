# Google sign-in and Tag Manager on Dokploy

This update is based on the Astro/Hono deployment branch `g`, commit `e18f3d6`. It adds the missing Google endpoints without changing the application framework, Compose service, or volume names. It does not include the larger feature release discussed separately.

1. Take a current SQLite backup. Keep the same Dokploy Compose service and data volume. Preserve the existing settings encryption key.
2. Apply the update to the deployed branch (or a release branch sourced from it). In Dokploy use the existing repository, `./docker-compose.yml`, and existing environment. Deploy and check `/api/health`.
3. Google OAuth uses the Client ID and Client Secret stored in `/bhai`, with environment variables as fallback. In Google Auth Platform the Web application client must allow `https://qtai.click/api/auth/callback/google` under **Authorized redirect URIs**. Keep `SITE_URL=https://qtai.click`.
4. Verify that `/api/auth/config` returns `{"googleAuthEnabled":true}`, and **Continue with Google** on `/auth` opens the Google account chooser. Complete one real sign-in and check the dashboard. For non-Gmail consumer Google accounts where Google is not authoritative for the address, use QuickieTime's email code.
5. On `https://qtai.click/` choose **Allow analytics** in the footer and verify that the container `GTM-MVVKCK5M` loads in Tag Assistant. Publish a GA4 Google tag to the desired measurement property inside that container if one is not already published. Do not configure tags to read writing inputs, account data, or user content. The container does not load before opt-in or on sign-in, dashboard, admin or checkout pages.

If applying the ZIP manually, extract it and use the included patch from a clean checkout of the deployment branch:

```sh
git switch g
git pull --ff-only origin g
git apply --check /path/to/quickietime-google-hotfix.patch
git apply --index /path/to/quickietime-google-hotfix.patch
git commit -m "Restore Google sign-in and add opt-in Tag Manager"
git push origin g
```

If Dokploy auto-deploy is enabled, watch the resulting deployment; otherwise deploy the existing service manually. Do not recreate the service or remove volumes.

Build: `pnpm build`. The Google test uses simulated provider responses and an in-memory SQLite database:

```sh
pnpm exec esbuild tests/google-oauth.test.ts --bundle --packages=external --platform=node --format=esm --outfile=.test-output/google-oauth.test.mjs
node --test .test-output/google-oauth.test.mjs
```
