# Exploratory session 2: library, export, and accessibility

- Date: 2026-12-02
- Time box: 30 minutes
- Charter: Examine the library/export entry points, file output, theme, and keyboard/accessibility affordances.
- Environment: excalidraw.com, Chromium, 1280x720.

## What I tried

Opened the Library sidebar, inspected its empty state, scanned the editor with axe, and reviewed export-related upstream reports. I checked the live UI for a repeatable export failure but did not find one suitable to report as a new bug.

## Findings

- The Library opens as a sidebar, not an ARIA dialog; its empty state explains how to add or browse items.
- Axe reports a critical `button-name` violation on the main menu trigger. Axe also finds an unnamed dialog, export scale radios without labels, and a visible/accessibility name mismatch in the export dialog. See `bugs/` for reports and duplicate searches.
- I found no new functional defect that I could reproduce reliably in this session.
