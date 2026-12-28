# Clickable mock

Static mock of the portal: 46 screens, sample data only, nothing is saved. It is the visual reference for `docs/DESIGN.md`.

## Open it

Open `index.html` in a browser. No server, no install, no internet needed.

Useful links (add after `index.html`):

| Link                     | Shows                                |
| ------------------------ | ------------------------------------ |
| `#/start`                | What the mock covers and open points |
| `#/home`                 | Dashboard                            |
| `#/trace`                | Trace a lot code                     |
| `#/enquiry`              | Order enquiry check                  |
| `#/finishing?wt=g`       | Product names in grams per piece     |
| `#/looms?lang=te`        | Telugu static text                   |
| `#/home?co=c2`           | One company of the group             |

Top bar: company, unit, period, role ("View as"), language, light or dark.

## What is inside

- `index.html`: loads everything.
- `assets/`: shared code and sample data (`data.js`, `calc.js` formulas, `stock.js`, `jobwork.js`, `capacity.js`, `i18n-words.js` and others).
- `screens/<id>.js`: one file per screen.

## Rules

- All names, firms, bills and numbers are invented sample data.
- Translations are a first draft and need a check by a native speaker.
- This folder is not part of the build. Prettier, lint and tests skip it.
- It is a design reference only. Product code does not import from it.
