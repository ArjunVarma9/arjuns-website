# Arjun Varma — Personal website

Website source for https://arjunvarma.me/.

## Development workflow
- `main` is production. Do not commit or merge to it without approval.
- `development` is the working branch for preview and review.
- Cloudflare Workers Builds should use `main` as its production branch and `npx wrangler preview` for non-production previews. Confirm those settings before release.
- Existing root `index.html` is retained for the legacy Pages deployment. The Workers site is in `public/`, so repository configuration and documentation are not published as Worker assets.

## Local preview
Run `python3 -m http.server 8000 --directory public`, then open http://localhost:8000/.
Alternatively, use `npx wrangler dev` for the Workers runtime.

## Before production
- Review all copy, article titles and links, profile photo and professional title with Arjun.
- Confirm Cloudflare production custom domain binding remains `arjunvarma.me`. If using source-controlled routes, add the existing custom-domain binding to Wrangler before production deployment; do not deploy to production until configuration is verified.
- Verify preview on desktop and mobile, keyboard navigation, and site links.
- Remove the development noindex metadata only when the production release is approved.
- Create a pull request from development to main; merge only after approval.
