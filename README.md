# Excalidraw QA

I built this project to practice testing a real open-source drawing product instead of a tutorial shop. Excalidraw is a good fit because its canvas, keyboard tools, and file exports create realistic interaction and data-integrity risks.

## Run it

```sh
npm install
npx playwright install
npm test
```

The suite targets Chromium, Firefox, and WebKit. Reports are written to `playwright-report/`.

## Findings

I reproduced accessibility findings in the main menu and export dialog. The missing dialog name matches [upstream issue #11961](https://github.com/excalidraw/excalidraw/issues/11961); I found no exact upstream match for the unlabeled export scale radios or main menu trigger. Reports and the related-issue search are in [bugs/](bugs/). I did not confirm a new functional bug. See the [test plan](docs/test-plan.md) and [exploratory notes](docs/sessions/).

## Limits and next steps

This tests the public deployment, which can change without notice. Canvas coordinates and native download behavior can vary by browser. The file picker is stubbed in export tests so the generated file bytes can be inspected consistently. Next I want to add verified resize coverage and capture screenshots for accessibility reports.
