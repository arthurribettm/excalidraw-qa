# 002: Main menu trigger has no accessible name

- Status: reproduced on live site; not filed upstream.
- Environment: Windows, Playwright Chromium, 1280x720, excalidraw.com, observed 2026-12-02.
- Severity: Accessibility, critical axe impact (`button-name`).

## Steps

1. Open https://excalidraw.com in a fresh browser context.
2. Wait for the editor to load.
3. Run axe with WCAG 2.1 A/AA tags.

## Expected

The main menu trigger button exposes a programmatic name describing its action.

## Actual

Axe reports `button-name` for `button[data-testid="main-menu-trigger"]`. It opens the main menu when clicked, but has no text, `aria-label`, or title.

## Evidence

The main UI axe scan in `tests/board.spec.ts` reports `button-name` on the live deployment. The button is actionable with Playwright's test ID, but a test ID does not provide an accessible name to assistive technology.

## Duplicate search

Searched upstream issues for missing Excalidraw button labels and the `main-menu-trigger` selector. I found no exact report for this button. [#10490](https://github.com/excalidraw/excalidraw/issues/10490) is the closest related issue; it covers missing ARIA labels on share and visual-debug controls, not the main menu trigger. No upstream report was filed.

Update 2026-12-03: two open upstream pull requests already fix this button, [#11300](https://github.com/excalidraw/excalidraw/pull/11300) and [#12784](https://github.com/excalidraw/excalidraw/pull/12784), so no new report is needed.
