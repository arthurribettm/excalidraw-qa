# Test plan

## Product and scope

I test the public Excalidraw web editor at `https://excalidraw.com` as a guest. The main risks are losing or corrupting a drawing, editing the wrong object, and producing an unusable export. I cover basic shapes, arrows, text, selection and history, zoom, the library panel, theme controls, exports, and saved-file round trips.

## Approach

Automated checks use Playwright with Chromium, Firefox, and WebKit. Canvas interactions select tools by accessible name and draw at fixed coordinates in a desktop viewport. Assertions should prefer exported `.excalidraw` scene JSON or downloaded file contents over canvas pixels. Axe scans cover the main editor and open panels. I explore less predictable behavior manually and record observations in `docs/sessions/`.

I do not automate every color/style combination, mobile gestures, collaboration, or every file error case. The public site can change independently of this repository; timing and browser-native download behavior can vary.

## Risks and coverage

| Risk | Coverage |
| --- | --- |
| Drawing tools create wrong geometry | Draw and inspect saved scene elements |
| Undo/redo loses or restores wrong state | Exercise history after edits |
| Text editing is not committed | Create text and inspect saved scene |
| Export has wrong format or empty content | Download PNG/SVG and inspect signature/content |
| Save/open round trip loses elements | Parse saved JSON, reopen, compare scene |
| Controls are inaccessible | Axe scan on editor and panels, plus keyboard paths |
| Zoom or theme control is difficult to find | Exercise UI control and verify state |

## Environment

Latest public deployment observed on 2026-12-02. Desktop Playwright projects run at 1280x720. Automated browser versions are those bundled with the installed Playwright version. Exploratory sessions use the live site in Chromium.
