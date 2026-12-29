# Anubhav Kumar Thakur | Portfolio

## Architecture
A dependency-free static portfolio. Independent semantic HTML sections have natural scrolling. Data is in `src/content.json`, visual diagrams in `src/visuals.mjs`, layout in `src/render.mjs`, interaction in `src/app.js`, and styles in `src/style.css`. The Node build emits the static website into `dist`. The hero animation types once, with an original interactive point-field canvas. Reduced motion displays complete content immediately. Projects are separate, linkable HTML case-study pages with problem, approach, implementation, results, and source/demo chapters. Project and technology filters are client-side.

## Run and deploy
```sh
node scripts/prepare.mjs
python3 -m http.server 4173 --directory dist
```
Render Static Site: branch `render-portfolio`, build command `node scripts/prepare.mjs`, publish directory `dist`. Use the existing service. `SKIP_INSTALL_DEPS=true` is supported. Auto-deploy may require an authorized Git provider connection; if not triggered automatically, deploy latest commit in Render.

## Résumé publishing (GitHub administrator)
The site does not accept public file uploads and has no runtime write endpoint. Administrators with GitHub repository write access authenticate with GitHub and publish a PDF in the deployed branch. This is persistent version-controlled storage, without new databases or paid infrastructure.
1. In the repo, select `render-portfolio` → `dist`.
2. Upload or replace `Anubhav-Kumar-Thakur-Resume.pdf` (PDF, max 5 MiB). The build checks regular-file status, size, PDF signature and EOF marker. An invalid file fails the new build and the previous deployment remains live. A valid PDF enables the hero and compact Résumé section download and view links. If absent there is no dedicated section. Only publish a PDF you are comfortable being public.
3. Commit. Open the existing Render service and trigger a deploy if autodeploy is not connected. To remove, delete the file and deploy again.
The repository is public, so a committed PDF may be publicly accessible immediately in GitHub, including its history. Do not commit private information. If irreversible history removal is needed, coordinate a separate remediation.

## Contact
The native validated form posts to FormSubmit, which handles verification, spam protection and email delivery. Recipient verification is a prerequisite; no local fake success response. Use the direct email link if submission is unavailable.

## Assets
The orbital visual is original procedural artwork; project and research diagrams are original conceptual illustrations, not experimental measurements or application screenshots. The ApnaAI screenshot was captured from its public live homepage on 29 December 2026. No authorized headshot or event photo was provided. Reported metrics are identified as such; the unsupported RAG numerical claim is omitted until original results are available. Organization emblems are from their official websites: [IIT Indore](https://www.iiti.ac.in/images/logo.png), [C-DAC](https://www.cdac.in/img/cdac-logo-sm.png), and [IIIT Manipur](https://www.iiitmanipur.ac.in/img/iiitm-logo.png). Technology brand icons are from Simple Icons and remain subject to applicable brand guidelines.

