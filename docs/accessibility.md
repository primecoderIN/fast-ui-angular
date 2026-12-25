# Accessibility

The package aims at WCAG 2.2 level AA. This page states what is built in, how it is checked, and what it does not
promise so your team can plan application-level audits accurately.

## What the components do

- **Angular CDK A11y, Bidi and Overlay.** Dialogs, drawers, menus, selects, comboboxes, popovers, tooltips and
  pickers use `@angular/cdk/a11y`, `@angular/cdk/bidi` and `@angular/cdk/overlay` for focus trapping, keyboard
  directionality, backdrop dismissal and portal rendering.
- **Keyboard.** Every control operates without a mouse: Tab and Shift+Tab move between controls, Enter or Space
  activates, arrow keys navigate menus, lists, tabs, radio groups, toolbars, calendars, sliders and trees, and Escape
  closes overlays and restores focus to the trigger. Horizontal arrow keys mirror in right-to-left layouts.
- **Focus.** A visible focus ring (`ring-focus`) displays for keyboard focus (`focus-visible`) only.
- **Contrast.** Text meets WCAG AA contrast (4.5:1 normal text, 3:1 large text) in both light and dark themes.
  Where the brand colour is too light for text, its darker `-text` shade is used. A tenant's custom primary colour
  is not contrast-checked automatically (see [Theme, branding and tokens](theming.md)).
- **Names and messages.** Form fields link labels, hints, success text and errors to their inputs via
  `aria-labelledby` and `aria-describedby`, and validation errors announce as `role="alert"`. Icon-only controls
  accept `aria-label`, and decorative icons carry `aria-hidden="true"`.
- **Motion.** Non-essential transitions and animations pause under `prefers-reduced-motion: reduce`, and the carousel
  never autoplays.
- **Layout.** Components reflow at narrow viewports (`sm` 640px, `md` 768px for `FastAppShellComponent`), and the
  stylesheet never locks page zoom.

## How it is checked

- **Component & behavioral suites (`npm run test:components`):** renders all 166 components across Light LTR, Dark
  LTR and Light RTL in Vitest + Angular `TestBed`, verifies all 29 `/signals` primitives + 2 directives, and asserts
  real keyboard/interaction flows (dialogs, drawers, menus, tabs, pickers, sliders, color picker, tour, rich text
  editor, Reactive Forms CVA sync).
- **Real Chromium Playwright + `axe-core` (`npm run test:a11y`):** runs WCAG 2.0/2.1 A and AA `axe-core` audits
  across the Docs Home and Full 166-component Playground in Light LTR, Dark LTR and Light RTL with zero violations,
  zero console errors and 0px horizontal overflow, plus end-to-end interaction checks.
- **Server rendering (`npm run test:ssr`):** renders components and entries under `@angular/platform-server` in Node.

Checks run in Chromium; see [Browser support](browser-support.md).

## What it does not promise

- **Automated checks catch only part of accessibility issues.** `axe-core` detects roughly a third to a half of WCAG
  failures and does not replace manual NVDA, JAWS or VoiceOver screen-reader passes. No manual assistive-technology
  audit is recorded for this release. Always audit composed application pages as a whole.
- **Bar chart series differ only by colour.** Line and area series also use distinct dash patterns; bar series do
  not.
- **Some controls rely on app-supplied accessible names.** Give icon-only buttons, charts, sparklines, tabs,
  segmented controls and bare inputs (`FastMentionsInputComponent`, `FastSliderComponent`, etc.) an explicit
  `aria-label` or `aria-labelledby`. For clickable rows in `FastDataTableComponent`, include a real link or button
  inside a cell for keyboard and screen-reader users.
- **Dragging has no single-pointer button alternative.** `FastResizablePanelsComponent` supports dragging and
  keyboard resizing (arrow keys, Home, End), so strict WCAG 2.5.7 single-pointer dragging alternatives should be
  added by the app (such as preset layout buttons) where required.
- **Charts are visual with screen-reader tables.** `FastLineChartComponent`, `FastAreaChartComponent`,
  `FastBarChartComponent` and `FastDonutChartComponent` render an `sr-only` data table named by `aria-label`;
  `FastGaugeChartComponent` exposes `role="meter"`; `FastSparklineComponent` is an `img` named by `aria-label` with
  no data table. See [Charts](charts.md).
- **The app supplies all words.** Labels, error messages, alt text and landmark/heading structure come from your
  application; see [Internationalization](internationalization.md).
- **Windows high contrast (`forced-colors`)** is not tested yet.

## Reporting a problem

Open an issue describing the component, browser, Angular version and what assistive technology announced or did. An
accessibility defect in a component is treated as a bug.
