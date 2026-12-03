# Anwar Tihama Lighting Technologies — website release

**Release:** 3 December 2026 | **Domain:** https://anwartihama.com

This is a static HTML/CSS/JavaScript website with 62 HTML pages, 12 detailed service pages, 30 technical guides, nine interactive calculators plus a calculator hub, and seven primary navigation destinations. There is no backend, build step, paid framework, or database. Original approved PNG artwork is preserved byte-for-byte in `assets/images/`.

## Preview before publishing

1. Extract the ZIP to a folder on your computer.
2. Open `index.html` in a modern browser to preview the homepage and browse the site. For a more faithful preview including the custom 404 and query-string links, run a local static server in that folder: `python -m http.server 8000` (on Windows, `py -m http.server 8000` may be necessary). Open `http://localhost:8000`.
3. Do not submit the contact form during a preview unless you intentionally want a real email enquiry. Clicking the form's Submit button sends information to FormSubmit.
4. The source is intentionally written in plain HTML with shared `assets/css/style.css` and `assets/js/main.js`; the calculators use `assets/js/calculators.js`. Page headers and footers are included in each HTML file so the navigation works even without JavaScript.

## Replace the existing GitHub Pages website

1. Back up the old repository or create a separate branch before editing it. The old website contained product and shop photographs which are not included here.
2. Open the GitHub repository that currently serves anwartihama.com. Confirm in Settings → Pages which branch and folder (usually `main` and `/ (root)`) are used as the publishing source.
3. Extract the ZIP and upload **the contents** directly to the existing publishing folder, not the ZIP file or a nested parent folder. `index.html`, `CNAME`, `services/`, `knowledge/`, `tools/` and `assets/` must be at the same level. Include `.nojekyll` if possible.
4. Replace the existing `index.html`, `thanks.html` and `CNAME` with these versions. Remove old unused building-material images and `logo.png` from the active publishing branch if you no longer want them accessible. Keep your backup. Do not remove unrelated configuration files that your actual hosting may require.
5. Commit the change and check the Pages deployment status. Keep the existing domain and DNS settings if already working. The `CNAME` file is unchanged: `anwartihama.com`. Confirm the custom domain and HTTPS in GitHub Pages settings.
6. Open the deployed home, services, knowledge, lux guide and calculator pages on desktop and mobile. Check the custom 404 by visiting a nonexistent path. The 404 page assumes the custom domain is served at `/`.
7. Once satisfied, submit `https://anwartihama.com/sitemap.xml` in Google Search Console if you have verified the property. Reindexing and ranking are not guaranteed.

## Contact settings

- Email: sales@anwartihama.com
- Telephone: +966 56 299 6597
- WhatsApp: https://wa.me/966562996597
- Location: Dammam, Eastern Province, Saudi Arabia (no office address claimed)
- Existing FormSubmit destination: https://formsubmit.co/sales@anwartihama.com
- New subject: New Project Enquiry – Anwar Tihama Lighting Technologies
- Success redirect: https://anwartihama.com/thanks.html

The original FormSubmit recipient and redirect have been retained. The original website disabled CAPTCHA; this version leaves FormSubmit's default CAPTCHA enabled, uses a honeypot, validates required fields and includes a consent notice. The processor may require email activation. A real submission was not sent. After deployment, send one deliberate test enquiry using non-sensitive information, follow any activation email instructions, confirm receipt and verify the redirect. Review FormSubmit's terms and data handling before launch.

## Contents and maintenance

- `services.html` and `services/`: 12 engineering disciplines with detailed scopes, inputs, methodology, deliverables and limitations.
- `knowledge.html` and `knowledge/`: 30 guides grouping all requested technical subjects by topic; the lux guide includes searchable task examples and source links.
- `standards.html`: searchable standards directory with verification status and links to publishers/authorities.
- `tools/index.html` and `tools/`: nine independent JavaScript calculators, with equations, validation, units and assumptions.
- `industries.html`, `about.html`, `contact.html`, `privacy.html`, `thanks.html`, `404.html`: additional pages.
- `assets/images/`: original approved header and icon, derived favicon/share image, and original SVG concept illustrations. The diagrams are illustrative, not completed client work or calculated photometric results.
- `robots.txt`, `sitemap.xml`, `CNAME`, `.nojekyll`: static hosting and SEO support. Meta descriptions, canonical URLs, OG metadata and accessible labels are included. No analytics or external font scripts are required.

### Updating content

The delivered pages are directly editable in any text editor. Update common contact/branding elements across HTML pages if those details change. For technical edits, review the relevant article plus any related service and standards pages. Keep external source links, sitemap dates and last-reviewed dates current. Do not publish full copyrighted standard tables, restricted directives, client drawings or employer materials.

## Technical and professional verification before launch

- The historic HCIS figures requested in the brief are not published because the historical copy located was marked restricted and a current authorized edition and publication permission could not be verified. The public HCIS guide explains the method and directs users to project-controlled requirements. Do not insert the historical 23/20/12 lx figures or pole dimensions without confirming the applicable authorized edition and permission to publish.
- General illuminance values are selected public guidance examples, not a normative reproduction of EN 12464. Office and classroom examples, warehouse tasks, circulation and industrial tasks are separated. Residential, outdoor, healthcare, road, security and emergency entries without independently verified numeric guidance are marked project/class/code-specific. Obtain the relevant full standards before project use.
- The standards directory identifies publicly confirmed editions where available. Some entries link to authority/publisher catalogues rather than a verified full standard. Controlled HCIS/Aramco scope and revisions must be confirmed via authorized channels. Several publisher links could not be independently opened in this environment; check all external links on the deployed website. Refer to `VERIFICATION.md`.
- The brand is represented as lighting technical support, not a licensed engineering consultancy, certified inspection service, accredited laboratory or approved authority partner. Regulated Saudi energy auditing and engineering work require the relevant authorizations. Before accepting paid work, confirm registration, employment permissions, applicable licensing and authorization for on-site measurements. Final engineering and life-safety design require appropriately authorized professionals.
- No fabricated projects, testimonials, registrations, staff counts, accreditation or client affiliations are included. All on-site work is subject to access and authorization.
- Privacy notice is a practical draft, not a legal determination. Confirm privacy obligations, third-party processing arrangements and retention practices before launch.

## Design reference research

The service presentation and knowledge-centre approach were informed by public websites of Sedkar, Umbra Lighting Design, Light & Design, ABAK and Iain Macrae. No third-party layout, brand, client photography or portfolio was copied. The graphic treatment uses the approved navy/gold logos and original technical concept illustrations.

## Test status

See `VERIFICATION.md` for static and browser checks. No live site was modified, no repository was accessed or changed, and no real form submission was sent.
