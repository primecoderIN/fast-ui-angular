# Testing with Playwright and Vitest

Every component gives its elements an ARIA role, an accessible name and a state — the same information a screen
reader uses. Tests can locate controls the way a user does: a button by its text, a field by its label, a dialog by
its title. Locators written this way keep passing when internal markup or styling changes. Components emit no
hard-coded test ids.

## Choosing a locator

Use the first locator that fits:

- **`getByRole(role, { name })`** for interactive controls and landmarks: buttons, links, fields, tabs, menu items,
  options, dialogs, alerts and table rows.
- **`getByLabel(text)`** for form inputs.
- **`getByText(text)`** for non-interactive marks: badges, tags, stat cards.

When a name appears more than once on a screen, scope the locator inside a container (`dialog`, `row`, `region`).
Pass `exact: true` when a shorter name is a substring of another (`"Active"` vs `"Inactive"`, `"Page 1"` vs
`"Page 13"`).

Avoid matching CSS utility classes or generated element ids (`fast-ff-1-label`). `data-*` attributes
(`data-checked`, `data-disabled`) are for styling — assert states through ARIA attributes instead (see
[States](#states)).

## Buttons and links

```ts
page.getByRole("button", { name: "Save changes" });
// An icon-only button is named by its aria-label.
page.getByRole("button", { name: "Show password" });
page.getByRole("link", { name: "Projects" });
```

## Form fields

```ts
await page.getByLabel("Project name").fill("Website redesign");
await page.getByLabel("Notes").fill("Ship before the review.");

// Select / Combobox: open the trigger, then click the option in the CDK overlay container.
await page.getByRole("combobox", { name: "Priority" }).click();
await page.getByRole("option", { name: "High" }).click();

// Phone field: country calling code selector and number textbox are separate controls.
await page.getByLabel("Country calling code").click();
await page.getByRole("option", { name: /United Kingdom/ }).click();
await page.getByLabel("Phone").fill("2071234567");

await page.getByRole("checkbox", { name: "Send me a daily summary" }).check();
await page.getByRole("switch", { name: "Email notifications" }).uncheck();
await page.getByRole("radio", { name: "Next day" }).check();
```

### Validation messages

```ts
await expect(page.getByRole("alert")).toHaveText("Project name is required");
await expect(page.getByLabel("Project name")).toHaveAttribute("aria-invalid", "true");
await expect(page.getByLabel("Project name")).toHaveAccessibleDescription("Project name is required");
```

## Tabs, segmented controls and menus

```ts
await page.getByRole("tab", { name: "Activity" }).click();
await expect(page.getByRole("tab", { name: "Activity" })).toHaveAttribute("aria-selected", "true");

await page
  .getByRole("radiogroup", { name: "Filter by status" })
  .getByRole("radio", { name: "Active", exact: true })
  .click();

await page.getByRole("button", { name: "Row actions" }).click();
await page.getByRole("menuitem", { name: "Edit" }).click();
```

## Dialogs, drawers, popovers and toasts

```ts
await page.getByRole("button", { name: "New project" }).click();
const dialog = page.getByRole("dialog", { name: "New project" });
await dialog.getByLabel("Project name").fill("Website redesign");
await page.keyboard.press("Escape");
await expect(dialog).toBeHidden();

// Confirmations with modalType="alert" expose role="alertdialog".
page.getByRole("alertdialog", { name: "Delete project?" });

// Toasts render inside the notifications region hosted by <fast-app-toaster>.
const notifications = page.getByRole("region", { name: "Notifications" });
await expect(notifications).toContainText("Your changes were saved.");
```

Popups rendered via Angular CDK (`Dialog`, `Drawer`, `Select`, `Combobox`, `DateTimePicker`, `ColorPicker`, `Menu`,
`Popover`, `Tooltip`) attach to `.cdk-overlay-container` at the end of `<body>`, outside the trigger's DOM subtree,
so locate options and menu items from `page`.

## Tables and pagination

```ts
const row = page.getByRole("row", { name: /PRJ-102/ });
await expect(row).toContainText("In progress");

const pager = page.getByRole("navigation", { name: "Pagination" });
await pager.getByRole("button", { name: "Page 2", exact: true }).click();
await expect(pager.getByRole("button", { name: "Page 2", exact: true })).toHaveAttribute("aria-current", "page");
```

## States

Assert state through ARIA attributes:

- **Disabled**: `toBeDisabled()` (covers native `disabled` and `aria-disabled="true"`).
- **Checked**: `toBeChecked()` / `not.toBeChecked()` (indeterminate checkboxes expose `aria-checked="mixed"`).
- **Selected**: `aria-selected="true"` on tabs, options and selectable table rows.
- **Expanded**: `aria-expanded="true"` on triggers for selects, menus, comboboxes, popovers and accordions.
- **Invalid & required**: `aria-invalid="true"` with `aria-describedby` pointing at the error message;
  `aria-required="true"`.
- **Loading**: `aria-busy="true"` on busy buttons, skeletons and loading tables.
- **Current page**: `aria-current="page"`.
- **Sorted column**: `aria-sort="ascending"` or `aria-sort="descending"`.

## Unit and component tests with Angular `TestBed` (Vitest / Jasmine)

Wrap components under test with `provideFastUi` (and `<fast-design-system-provider>` if the component triggers
toasts or reads theme/direction):

```ts
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FastButtonComponent, provideFastUi } from "@primecoderin/fast-ui-angular";

@Component({
  imports: [FastButtonComponent],
  template: `<fast-button variant="primary" (clicked)="saved = true">Save</fast-button>`,
})
class SaveHostComponent {
  saved = false;
}

TestBed.configureTestingModule({
  imports: [SaveHostComponent],
  providers: [provideFastUi({ themeMode: "light", direction: "ltr" })],
});
const fixture = TestBed.createComponent(SaveHostComponent);
fixture.detectChanges();
fixture.nativeElement.querySelector("button")?.click();
```

- **Use `themeMode: "light"` or `"dark"`** in Happy DOM / jsdom tests unless you stub `window.matchMedia` for
  `"system"`.
- **Layout-dependent assertions** (popover geometry, scroll snap, contrast checks) need a real browser engine: run
  Playwright (as this repository does in `tests/e2e/a11y.spec.mjs`) alongside fast `TestBed` component specs.

## Angular CDK Component Harnesses (`@primecoderin/fast-ui-angular/testing`)

For strongly typed, refactor-proof tests that run identically in Angular `TestBed` and E2E runners, import any of the
26 CDK `ComponentHarness` classes from `@primecoderin/fast-ui-angular/testing` (`FastButtonHarness`,
`FastTextFieldHarness`, `FastPasswordFieldHarness`, `FastCurrencyFieldHarness`, `FastNumberFieldHarness`,
`FastOtpInputHarness`, `FastSelectFieldHarness`, `FastCheckboxFieldHarness`, `FastSwitchFieldHarness`,
`FastRadioGroupFieldHarness`, `FastSliderHarness`, `FastRatingHarness`, `FastDateInputHarness`, `FastTabsHarness`,
`FastDialogHarness`, `FastDrawerHarness`, `FastMenuHarness`, `FastDataTableHarness`, `FastTreeTableHarness`,
`FastAlertHarness`, `FastAccordionHarness`, `FastPaginationHarness`, `FastBreadcrumbHarness`, `FastStepperHarness`,
`FastTooltipHarness`, `FastToasterHarness`):

```ts
import { TestbedHarnessEnvironment } from "@angular/cdk/testing/testbed";
import { FastButtonHarness, FastSelectFieldHarness } from "@primecoderin/fast-ui-angular/testing";

const loader = TestbedHarnessEnvironment.loader(fixture);
const select = await loader.getHarness(FastSelectFieldHarness.with({ label: "Priority" }));
await select.selectOption("High");
const save = await loader.getHarness(FastButtonHarness.with({ text: "Save" }));
await save.click();
```
