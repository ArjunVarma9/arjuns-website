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
- The existing production custom-domain binding (`arjunvarma.me`) is recorded in `wrangler.jsonc`. Keep it in source control; do not modify or add DNS records or redirect rules as part of website releases.
- Verify preview on desktop and mobile, keyboard navigation, and site links.
- The initial review release retains the noindex metadata so direct visitors can review the site before search-engine indexing is enabled. Remove it after content and SEO are approved.
- Create a pull request from development to main; merge only after approval.
