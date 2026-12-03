# 001: Export dialog accessibility findings

- Status: reproduced on live site; not filed upstream.
- Environment: Windows, Playwright Chromium, 1280x720, excalidraw.com, observed 2026-12-02.
- Severity: Accessibility. Axe reports a critical unlabeled form control and serious dialog/name issues.

## Steps

1. Open https://excalidraw.com.
2. Open the main menu, then choose **Export image...**.
3. Run axe on `[role="dialog"]` with WCAG 2.1 A/AA tags.

## Expected

The dialog has an accessible name, all radio controls have accessible labels, and button visible text is included in its accessible name.

## Actual

Axe reports `aria-dialog-name`: the dialog points to a missing `dialog-title` element. It reports `label` for all three `exportScale` radio inputs. It also reports `label-content-name-mismatch` for the copy-to-clipboard button, whose aria-label differs from its visible text.

## Evidence

Automated scan in `tests/board.spec.ts` on the live deployment. Targets observed: `.Modal` with `aria-labelledby="dialog-title"`, `.active > input[type="radio"][name="exportScale"]` and its sibling choices, and `.ImageExportModal__settings__buttons__button` with `aria-label="Copy PNG to clipboard"`.

## Duplicate search

Searched upstream issues for export-dialog radio labels and missing dialog names. [#11961](https://github.com/excalidraw/excalidraw/issues/11961) reports the same dangling `aria-labelledby` issue in dialogs, so that finding is already known upstream. [#2183](https://github.com/excalidraw/excalidraw/issues/2183) discusses unclear size options in the export dialog, but is not the same as the unlabeled radio controls. I found no exact issue for those radios or the copy button name mismatch. No upstream report was filed.
