# JYO Tea House — Vercel Static Website

Preserves approved v28 layout, menu, illustrations, typography, and motion. Every image and font is extracted from the approved HTML without recompression. Content-hashed assets enable long-lived caching.

## Deploy with Vercel CLI

1. Extract this ZIP.
2. Open Terminal in the folder containing vercel.json.
3. Run these commands:

    vercel login
    vercel --prod

If the CLI is not installed, run npx vercel@latest --prod instead. Log in with your own Vercel account and follow the CLI prompts. No backend, environment variables, dependencies or paid APIs are required by this website.

## Deploy from GitHub

Upload this folder's contents into a GitHub repository and import it from the Vercel dashboard. Framework Preset: Other. Build and Install Commands: blank. Output Directory: public. The included vercel.json supplies these defaults. Click Deploy.

## Preview locally

    python3 -m http.server 8080 --directory public

Open http://localhost:8080. Do not open index.html directly from the file manager, because asset links are root-relative.

## After deployment

- Connect your confirmed custom domain in Vercel.
- Set the canonical URL, Open Graph URL/image and sitemap using that actual domain before public search launch. No domain has been invented.
- Confirm prices marked TBA and actual store information before announcing the site.
- Existing SEO title, description and favicon are preserved. robots.txt permits crawling.
- All visual and interactive features remain client-side. This package does not implement a backend or perform a live deployment.

## Validation

Image assets were extracted byte-for-byte. All images were decoded for validity, scripts were syntax checked, and every public file was checked using a local HTTP server. Browser rendering and actual Vercel deployment have not been verified in this environment.
