# Website verification and launch checks

## Automated checks completed

- 62 HTML pages generated; one H1 per page; no duplicate IDs detected.
- 2,552 internal links and asset references checked; zero missing files or target fragments.
- Original header and standalone logo PNGs copied unmodified.
- Both JavaScript files passed Node syntax checks.
- Chromium offline render checks at desktop (1440 × 950) and mobile (390 × 844) for all 62 pages: no horizontal document overflow or uncaught JavaScript errors.
- The browser environment blocks direct HTTP/file navigation; rendering used the same generated HTML, CSS and JS in an offline browser document with local assets embedded for testing (a resized preview logo only). This does not constitute a live hosting test.
- Search/filter interactions verified on the standards, knowledge and lux-level pages; contact service preselection tested with simulated query string; contact form required field validation and target checked. Mobile navigation open/close and Escape handling checked.
- Screenshots reviewed for home, service directory, lux guide and calculator layout; responsive styles adjusted after review.
- No external live form submission or live deployment was attempted.

### Calculator baseline tests

| Calculator | Input example | Expected and actual |
|---|---|---|
| Fixture count | 300 lx, 200 m², 12000 lm, UF .6, MF .8 | 11 luminaires |
| Uniformity | 150 lx min / 300 lx average | 0.500 |
| Annual energy | 100 fixtures, 100 W, 3650 h | 36,500 kWh/year |
| LED retrofit | 100 × 150 W vs 100 × 80 W, 3650 h | 25,550 kWh/year |
| Cost savings | 25550 kWh × 0.2 currency units | 5,110.00/year |
| Simple payback | 20000 investment / 5110 annual savings | 3.91 years |
| Battery capacity | 540 Wh/night, 3 nights, .8 DoD, .9 efficiency, 24 V | 93.75 Ah |
| PV capacity | 540 Wh/day, 4 peak-sun hours, .7 efficiency | 192.86 Wp |
| Power density | 100 × 40 W / 500 m² | 8.00 W/m² |

All nine calculators were also tested with blank input and reset; the uniformity calculator rejects minimum illuminance above the average.

## Open items for the website owner

1. Confirm commercial/engineering/energy service authorization before operating; review website language against actual capabilities and legal obligations.
2. Confirm controlled HCIS/Aramco documents and permissions before publishing any restricted criteria. No numeric HCIS targets are included.
3. Independently review the technical content and project-applicable standards. Public reference sources and publisher pages are linked on relevant articles. Not all external links or full standard text could be accessed/verified. Treat general links as research starting points.
4. Confirm the privacy notice, FormSubmit activation and one deliberate live email submission, followed by successful redirect.
5. Confirm domain, HTTPS, mobile behavior and live 404 after deployment; test external links on the live site.
