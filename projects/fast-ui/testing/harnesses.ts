import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters, type TestElement } from "@angular/cdk/testing";

export interface FastButtonHarnessFilters extends BaseHarnessFilters {
  text?: string | RegExp | undefined;
  disabled?: boolean | undefined;
}

/** Angular CDK `ComponentHarness` for `<fast-button>`. Works in both Vitest/TestBed and E2E harnesses. */
export class FastButtonHarness extends ComponentHarness {
  static hostSelector = "fast-button";

  private readonly button = this.locatorFor("button");

  static with(options: FastButtonHarnessFilters = {}): HarnessPredicate<FastButtonHarness> {
    return new HarnessPredicate(FastButtonHarness, options)
      .addOption("text", options.text, (harness, text) => HarnessPredicate.stringMatches(harness.getText(), text))
      .addOption("disabled", options.disabled, async (harness, disabled) => (await harness.isDisabled()) === disabled);
  }

  async click(): Promise<void> {
    return (await this.button()).click();
  }

  async getText(): Promise<string> {
    return (await (await this.button()).text()).trim();
  }

  async isDisabled(): Promise<boolean> {
    const btn = await this.button();
    const nativeDisabled = (await btn.getProperty<boolean>("disabled")) === true;
    const ariaDisabled = (await btn.getAttribute("aria-disabled")) === "true";
    return nativeDisabled || ariaDisabled;
  }

  async isLoading(): Promise<boolean> {
    const btn = await this.button();
    return (await btn.getAttribute("aria-busy")) === "true" || (await btn.getAttribute("data-loading")) !== null;
  }

  async getAriaLabel(): Promise<string | null> {
    return (await this.button()).getAttribute("aria-label");
  }
}

export interface FastFieldHarnessFilters extends BaseHarnessFilters {
  label?: string | RegExp | undefined;
}

/** Angular CDK `ComponentHarness` for `<fast-text-field>` and `<fast-form-text-field>`. */
export class FastTextFieldHarness extends ComponentHarness {
  static hostSelector = "fast-text-field";

  private readonly inputEl = this.locatorFor("input");
  private readonly labelEl = this.locatorForOptional("label");
  private readonly errorEl = this.locatorForOptional('[role="alert"]');

  static with(options: FastFieldHarnessFilters = {}): HarnessPredicate<FastTextFieldHarness> {
    return new HarnessPredicate(FastTextFieldHarness, options).addOption("label", options.label, (harness, label) =>
      HarnessPredicate.stringMatches(harness.getLabel(), label),
    );
  }

  async getValue(): Promise<string> {
    return (await (await this.inputEl()).getProperty<string>("value")) ?? "";
  }

  async setValue(value: string): Promise<void> {
    const el = await this.inputEl();
    await el.clear();
    if (value.length > 0) await el.sendKeys(value);
  }

  async clear(): Promise<void> {
    await (await this.inputEl()).clear();
  }

  async blur(): Promise<void> {
    await (await this.inputEl()).blur();
  }

  async getLabel(): Promise<string> {
    const lbl = await this.labelEl();
    return lbl ? (await lbl.text()).trim() : "";
  }

  async getErrorMessage(): Promise<string | null> {
    const err = await this.errorEl();
    return err ? (await err.text()).trim() : null;
  }

  async isInvalid(): Promise<boolean> {
    return (await (await this.inputEl()).getAttribute("aria-invalid")) === "true";
  }

  async isDisabled(): Promise<boolean> {
    return (await (await this.inputEl()).getProperty<boolean>("disabled")) === true;
  }
}

/** Angular CDK `ComponentHarness` for `<fast-select-field>`. */
export class FastSelectFieldHarness extends ComponentHarness {
  static hostSelector = "fast-select-field";

  private readonly trigger = this.locatorFor('button[role="combobox"]');
  private readonly labelEl = this.locatorForOptional('label, [id$="-label"]');
  private readonly docRoot = this.documentRootLocatorFactory();

  static with(options: FastFieldHarnessFilters = {}): HarnessPredicate<FastSelectFieldHarness> {
    return new HarnessPredicate(FastSelectFieldHarness, options).addOption("label", options.label, (harness, label) =>
      HarnessPredicate.stringMatches(harness.getLabel(), label),
    );
  }

  async getLabel(): Promise<string> {
    const trig = await this.trigger();
    const labelledBy = await trig.getAttribute("aria-labelledby");
    if (labelledBy) {
      const refEl = await this.docRoot.locatorForOptional(`#${labelledBy.split(/\s+/)[0]}`)();
      if (refEl) return (await refEl.text()).trim();
    }
    const lbl = await this.labelEl();
    if (lbl) return (await lbl.text()).trim();
    return ((await trig.getAttribute("aria-label")) ?? "").trim();
  }

  async isOpen(): Promise<boolean> {
    const marker = await this.locatorForOptional('[data-open], [aria-expanded="true"]')();
    return marker !== null;
  }

  async open(): Promise<void> {
    if (!(await this.isOpen())) await (await this.trigger()).click();
  }

  async close(): Promise<void> {
    if (await this.isOpen()) await (await this.trigger()).click();
  }

  async getValueText(): Promise<string> {
    return (await (await this.trigger()).text()).trim();
  }

  async isDisabled(): Promise<boolean> {
    return (await (await this.trigger()).getProperty<boolean>("disabled")) === true;
  }

  async getOptions(): Promise<string[]> {
    await this.open();
    const opts = await this.docRoot.locatorForAll('[role="option"]')();
    return Promise.all(opts.map(async (o) => (await o.text()).trim()));
  }

  async selectOption(label: string | RegExp): Promise<void> {
    await this.open();
    const opts = await this.docRoot.locatorForAll('[role="option"]')();
    for (const opt of opts) {
      const text = (await opt.text()).trim();
      const matched = typeof label === "string" ? text === label : label.test(text);
      if (matched) {
        await opt.click();
        return;
      }
    }
    throw new Error(`FastSelectFieldHarness: no option matching ${String(label)}`);
  }
}

/** Angular CDK `ComponentHarness` for `<fast-checkbox-field>`. */
export class FastCheckboxFieldHarness extends ComponentHarness {
  static hostSelector = "fast-checkbox-field";

  private readonly checkbox = this.locatorFor('input[type="checkbox"]');
  private readonly labelEl = this.locatorForOptional("label");

  static with(options: FastFieldHarnessFilters = {}): HarnessPredicate<FastCheckboxFieldHarness> {
    return new HarnessPredicate(FastCheckboxFieldHarness, options).addOption("label", options.label, (harness, label) =>
      HarnessPredicate.stringMatches(harness.getLabel(), label),
    );
  }

  async getLabel(): Promise<string> {
    const lbl = await this.labelEl();
    return lbl ? (await lbl.text()).trim() : "";
  }

  async isChecked(): Promise<boolean> {
    return (await (await this.checkbox()).getProperty<boolean>("checked")) === true;
  }

  async isDisabled(): Promise<boolean> {
    return (await (await this.checkbox()).getProperty<boolean>("disabled")) === true;
  }

  async toggle(): Promise<void> {
    await (await this.checkbox()).click();
  }

  async check(): Promise<void> {
    if (!(await this.isChecked())) await this.toggle();
  }

  async uncheck(): Promise<void> {
    if (await this.isChecked()) await this.toggle();
  }
}

/** Angular CDK `ComponentHarness` for `<fast-switch-field>`. */
export class FastSwitchFieldHarness extends ComponentHarness {
  static hostSelector = "fast-switch-field";

  private readonly switchEl = this.locatorFor('[role="switch"]');
  private readonly labelEl = this.locatorForOptional("label, span");

  static with(options: FastFieldHarnessFilters = {}): HarnessPredicate<FastSwitchFieldHarness> {
    return new HarnessPredicate(FastSwitchFieldHarness, options).addOption("label", options.label, (harness, label) =>
      HarnessPredicate.stringMatches(harness.getLabel(), label),
    );
  }

  async getLabel(): Promise<string> {
    const lbl = await this.labelEl();
    return lbl ? (await lbl.text()).trim() : "";
  }

  async isChecked(): Promise<boolean> {
    return (await (await this.switchEl()).getAttribute("aria-checked")) === "true";
  }

  async isDisabled(): Promise<boolean> {
    const el = await this.switchEl();
    return (await el.getProperty<boolean>("disabled")) === true || (await el.getAttribute("aria-disabled")) === "true";
  }

  async toggle(): Promise<void> {
    await (await this.switchEl()).click();
  }

  async check(): Promise<void> {
    if (!(await this.isChecked())) await this.toggle();
  }

  async uncheck(): Promise<void> {
    if (await this.isChecked()) await this.toggle();
  }
}

export interface FastTabsHarnessFilters extends BaseHarnessFilters {
  label?: string | RegExp | undefined;
}

/** Angular CDK `ComponentHarness` for `<fast-tabs>`. */
export class FastTabsHarness extends ComponentHarness {
  static hostSelector = "fast-tabs";

  private readonly tabList = this.locatorFor('[role="tablist"]');
  private readonly tabs = this.locatorForAll('[role="tab"]');

  static with(options: FastTabsHarnessFilters = {}): HarnessPredicate<FastTabsHarness> {
    return new HarnessPredicate(FastTabsHarness, options).addOption("label", options.label, async (harness, label) =>
      HarnessPredicate.stringMatches((await (await harness.tabList()).getAttribute("aria-label")) ?? "", label),
    );
  }

  async getTabLabels(): Promise<string[]> {
    const list = await this.tabs();
    return Promise.all(list.map(async (t) => (await t.text()).trim()));
  }

  async getSelectedTabLabel(): Promise<string | null> {
    for (const tab of await this.tabs()) {
      if ((await tab.getAttribute("aria-selected")) === "true") return (await tab.text()).trim();
    }
    return null;
  }

  async selectTab(label: string | RegExp): Promise<void> {
    for (const tab of await this.tabs()) {
      const text = (await tab.text()).trim();
      const matched = typeof label === "string" ? text === label : label.test(text);
      if (matched) {
        await tab.click();
        return;
      }
    }
    throw new Error(`FastTabsHarness: no tab matching ${String(label)}`);
  }
}

export interface FastTitleHarnessFilters extends BaseHarnessFilters {
  title?: string | RegExp | undefined;
}

/** Angular CDK `ComponentHarness` for declarative `<fast-dialog>` and programmatic `FastDialogService` dialogs. */
export class FastDialogHarness extends ComponentHarness {
  static hostSelector = '[role="dialog"], [role="alertdialog"]';

  private readonly heading = this.locatorForOptional("h2");
  private readonly closeBtn = this.locatorForOptional('button[aria-label*="Close"], button[aria-label*="Dismiss"]');

  static with(options: FastTitleHarnessFilters = {}): HarnessPredicate<FastDialogHarness> {
    return new HarnessPredicate(FastDialogHarness, options).addOption("title", options.title, (harness, title) =>
      HarnessPredicate.stringMatches(harness.getTitle(), title),
    );
  }

  async getTitle(): Promise<string> {
    const h = await this.heading();
    return h ? (await h.text()).trim() : "";
  }

  async getRole(): Promise<string | null> {
    return (await this.host()).getAttribute("role");
  }

  async getText(): Promise<string> {
    return (await (await this.host()).text()).trim();
  }

  async close(): Promise<void> {
    const btn = await this.closeBtn();
    if (!btn) throw new Error("FastDialogHarness: dialog has no close button");
    await btn.click();
  }
}

/** Angular CDK `ComponentHarness` for `<fast-drawer>` and `FastDrawerService` drawers. */
export class FastDrawerHarness extends ComponentHarness {
  static hostSelector = "fast-drawer [role='dialog'], fast-programmatic-drawer-shell [role='dialog']";

  private readonly heading = this.locatorForOptional("h2");
  private readonly closeBtn = this.locatorForOptional('button[aria-label*="Close"]');

  static with(options: FastTitleHarnessFilters = {}): HarnessPredicate<FastDrawerHarness> {
    return new HarnessPredicate(FastDrawerHarness, options).addOption("title", options.title, (harness, title) =>
      HarnessPredicate.stringMatches(harness.getTitle(), title),
    );
  }

  async getTitle(): Promise<string> {
    const h = await this.heading();
    return h ? (await h.text()).trim() : "";
  }

  async getText(): Promise<string> {
    return (await (await this.host()).text()).trim();
  }

  async close(): Promise<void> {
    const btn = await this.closeBtn();
    if (!btn) throw new Error("FastDrawerHarness: drawer has no close button");
    await btn.click();
  }
}

export interface FastMenuHarnessFilters extends BaseHarnessFilters {
  triggerText?: string | RegExp | undefined;
}

/** Angular CDK `ComponentHarness` for `<fast-menu>`. */
export class FastMenuHarness extends ComponentHarness {
  static hostSelector = "fast-menu";

  private readonly trigger = this.locatorFor("button");
  private readonly docRoot = this.documentRootLocatorFactory();

  static with(options: FastMenuHarnessFilters = {}): HarnessPredicate<FastMenuHarness> {
    return new HarnessPredicate(FastMenuHarness, options).addOption(
      "triggerText",
      options.triggerText,
      async (harness, text) => HarnessPredicate.stringMatches(await harness.getTriggerText(), text),
    );
  }

  async getTriggerText(): Promise<string> {
    return (await (await this.trigger()).text()).trim();
  }

  async isOpen(): Promise<boolean> {
    const marker = await this.locatorForOptional('[data-open], [aria-expanded="true"]')();
    return marker !== null;
  }

  async open(): Promise<void> {
    if (!(await this.isOpen())) await (await this.trigger()).click();
  }

  async close(): Promise<void> {
    if (await this.isOpen()) await (await this.trigger()).click();
  }

  async getItemTexts(): Promise<string[]> {
    await this.open();
    const items = await this.docRoot.locatorForAll(
      '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]',
    )();
    return Promise.all(items.map(async (item) => (await item.text()).trim()));
  }

  async clickItem(label: string | RegExp): Promise<void> {
    await this.open();
    const items = await this.docRoot.locatorForAll(
      '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]',
    )();
    for (const item of items) {
      const text = (await item.text()).trim();
      const matched = typeof label === "string" ? text === label : label.test(text);
      if (matched) {
        await item.click();
        return;
      }
    }
    throw new Error(`FastMenuHarness: no menu item matching ${String(label)}`);
  }
}

/** Angular CDK `ComponentHarness` for `<fast-data-table>`. */
export class FastDataTableHarness extends ComponentHarness {
  static hostSelector = "fast-data-table";

  private readonly table = this.locatorForOptional("table");
  private readonly headers = this.locatorForAll("thead th");
  private readonly bodyRows = this.locatorForAll("tbody tr");

  static with(options: FastFieldHarnessFilters = {}): HarnessPredicate<FastDataTableHarness> {
    return new HarnessPredicate(FastDataTableHarness, options).addOption(
      "label",
      options.label,
      async (harness, label) => {
        const tbl = await harness.table();
        const aria = tbl ? ((await tbl.getAttribute("aria-label")) ?? "") : "";
        return HarnessPredicate.stringMatches(aria, label);
      },
    );
  }

  async getHeaderTexts(): Promise<string[]> {
    return Promise.all((await this.headers()).map(async (h) => (await h.text()).trim()));
  }

  async getRowCount(): Promise<number> {
    return (await this.bodyRows()).length;
  }

  async getCellText(rowIndex: number, colIndex: number): Promise<string> {
    const rows = await this.bodyRows();
    const row = rows[rowIndex];
    if (!row) throw new Error(`FastDataTableHarness: row ${rowIndex} out of bounds`);
    const cells = await this.locatorForAll(`tbody tr:nth-child(${rowIndex + 1}) td`)();
    const cell = cells[colIndex];
    if (!cell) throw new Error(`FastDataTableHarness: col ${colIndex} out of bounds`);
    return (await cell.text()).trim();
  }

  async clickHeaderSort(headerText: string | RegExp): Promise<void> {
    const buttons = await this.locatorForAll("thead th button")();
    for (const btn of buttons) {
      const text = (await btn.text()).trim();
      const matched = typeof headerText === "string" ? text === headerText : headerText.test(text);
      if (matched) {
        await btn.click();
        return;
      }
    }
    throw new Error(`FastDataTableHarness: no sortable header matching ${String(headerText)}`);
  }

  async isLoading(): Promise<boolean> {
    const busy = await this.locatorForOptional('[aria-busy="true"]')();
    return busy !== null;
  }
}

/** Angular CDK `ComponentHarness` for `<fast-alert>`. */
export class FastAlertHarness extends ComponentHarness {
  static hostSelector = "fast-alert";

  private readonly alertRoot = this.locatorFor('[role="alert"], [role="status"]');
  private readonly dismissBtn = this.locatorForOptional("button[aria-label]");

  async getRole(): Promise<string | null> {
    return (await this.alertRoot()).getAttribute("role");
  }

  async getText(): Promise<string> {
    return (await (await this.alertRoot()).text()).trim();
  }

  async dismiss(): Promise<void> {
    const btn = await this.dismissBtn();
    if (!btn) throw new Error("FastAlertHarness: alert is not dismissible");
    await btn.click();
  }
}

/** Angular CDK `ComponentHarness` for `<fast-accordion>`. */
export class FastAccordionHarness extends ComponentHarness {
  static hostSelector = "fast-accordion";

  private readonly triggers = this.locatorForAll("button[aria-expanded]");

  async getItemTitles(): Promise<string[]> {
    return Promise.all((await this.triggers()).map(async (btn) => (await btn.text()).trim()));
  }

  private async findTrigger(title: string | RegExp): Promise<TestElement> {
    for (const btn of await this.triggers()) {
      const text = (await btn.text()).trim();
      const matched = typeof title === "string" ? text === title : title.test(text);
      if (matched) return btn;
    }
    throw new Error(`FastAccordionHarness: no item matching ${String(title)}`);
  }

  async toggleItem(title: string | RegExp): Promise<void> {
    await (await this.findTrigger(title)).click();
  }

  async isItemExpanded(title: string | RegExp): Promise<boolean> {
    return (await (await this.findTrigger(title)).getAttribute("aria-expanded")) === "true";
  }
}

/** Angular CDK `ComponentHarness` for `<fast-pagination>`. */
export class FastPaginationHarness extends ComponentHarness {
  static hostSelector = "fast-pagination";

  private readonly navButtons = this.locatorForAll("nav button");
  private readonly pageSizeTrigger = this.locatorForOptional('button[role="combobox"]');
  private readonly docRoot = this.documentRootLocatorFactory();

  async getCurrentPage(): Promise<string | null> {
    for (const btn of await this.navButtons()) {
      if ((await btn.getAttribute("aria-current")) === "page") return (await btn.text()).trim();
    }
    return null;
  }

  async goToPage(pageNumber: number): Promise<void> {
    const target = String(pageNumber);
    for (const btn of await this.navButtons()) {
      if ((await btn.text()).trim() === target) {
        await btn.click();
        return;
      }
    }
    throw new Error(`FastPaginationHarness: page ${pageNumber} button not found`);
  }

  async getPageSize(): Promise<number | null> {
    const trigger = await this.pageSizeTrigger();
    if (!trigger) return null;
    const parsed = Number((await trigger.text()).trim());
    return Number.isFinite(parsed) ? parsed : null;
  }

  async selectPageSize(size: number): Promise<void> {
    const trigger = await this.pageSizeTrigger();
    if (!trigger) throw new Error("FastPaginationHarness: pageSizeOptions selector is not rendered");
    await trigger.click();
    const target = String(size);
    const options = await this.docRoot.locatorForAll('[role="listbox"] [role="option"]')();
    for (const opt of options) {
      if ((await opt.text()).trim() === target) {
        await opt.click();
        return;
      }
    }
    throw new Error(`FastPaginationHarness: page size option ${size} not found`);
  }
}

/** Angular CDK `ComponentHarness` for `<fast-app-toaster>`. */
export class FastToasterHarness extends ComponentHarness {
  static hostSelector = "fast-app-toaster";

  private readonly toastItems = this.locatorForAll(
    '[role="region"] > [role="status"], [role="region"] > [role="alert"]',
  );

  async getToastCount(): Promise<number> {
    return (await this.toastItems()).length;
  }

  async getToastTexts(): Promise<string[]> {
    return Promise.all((await this.toastItems()).map(async (t) => (await t.text()).trim()));
  }

  async dismissFirst(): Promise<void> {
    const btn = await this.locatorForOptional('[role="region"] button')();
    if (!btn) throw new Error("FastToasterHarness: no active toast to dismiss");
    await btn.click();
  }
}

/** Angular CDK `ComponentHarness` for `<fast-number-field>`. */
export class FastNumberFieldHarness extends ComponentHarness {
  static hostSelector = "fast-number-field";

  private readonly input = this.locatorFor('input[role="spinbutton"]');
  private readonly buttons = this.locatorForAll("button");

  async getValue(): Promise<string> {
    return (await this.input()).getProperty<string>("value");
  }

  async setValue(val: string): Promise<void> {
    const el = await this.input();
    await el.clear();
    if (val.length > 0) await el.sendKeys(val);
    await el.blur();
  }

  async increment(): Promise<void> {
    const btns = await this.buttons();
    const inc = btns[btns.length - 1];
    if (!inc) throw new Error("FastNumberFieldHarness: increment button not found");
    await inc.click();
  }

  async decrement(): Promise<void> {
    const btns = await this.buttons();
    const dec = btns[0];
    if (!dec) throw new Error("FastNumberFieldHarness: decrement button not found");
    await dec.click();
  }

  async isDisabled(): Promise<boolean> {
    return (await this.input()).getProperty<boolean>("disabled");
  }
}

/** Angular CDK `ComponentHarness` for `<fast-password-field>`. */
export class FastPasswordFieldHarness extends ComponentHarness {
  static hostSelector = "fast-password-field";

  private readonly input = this.locatorFor("input");
  private readonly toggleBtn = this.locatorFor("button");

  async getValue(): Promise<string> {
    return (await this.input()).getProperty<string>("value");
  }

  async setValue(val: string): Promise<void> {
    const el = await this.input();
    await el.clear();
    if (val.length > 0) await el.sendKeys(val);
    await el.blur();
  }

  async isRevealed(): Promise<boolean> {
    return (await (await this.input()).getAttribute("type")) === "text";
  }

  async toggleReveal(): Promise<void> {
    await (await this.toggleBtn()).click();
  }
}

/** Angular CDK `ComponentHarness` for `<fast-currency-field>`. */
export class FastCurrencyFieldHarness extends ComponentHarness {
  static hostSelector = "fast-currency-field";

  private readonly input = this.locatorFor("input");

  async getValue(): Promise<string> {
    return (await this.input()).getProperty<string>("value");
  }

  async setValue(val: string): Promise<void> {
    const el = await this.input();
    await el.focus();
    await el.clear();
    if (val.length > 0) await el.sendKeys(val);
    await el.blur();
  }

  async isDisabled(): Promise<boolean> {
    return (await this.input()).getProperty<boolean>("disabled");
  }
}

/** Angular CDK `ComponentHarness` for `<fast-otp-input>`. */
export class FastOtpInputHarness extends ComponentHarness {
  static hostSelector = "fast-otp-input";

  private readonly slots = this.locatorForAll("input");

  async getSlotCount(): Promise<number> {
    return (await this.slots()).length;
  }

  async getValue(): Promise<string> {
    const list = await this.slots();
    const chars = await Promise.all(list.map((s) => s.getProperty<string>("value")));
    return chars.join("");
  }

  async enterCode(code: string): Promise<void> {
    const list = await this.slots();
    for (let i = 0; i < Math.min(list.length, code.length); i++) {
      const slot = list[i]!;
      await slot.clear();
      await slot.sendKeys(code[i]!);
    }
  }
}

/** Angular CDK `ComponentHarness` for `<fast-radio-group-field>`. */
export class FastRadioGroupFieldHarness extends ComponentHarness {
  static hostSelector = "fast-radio-group-field";

  private readonly inputs = this.locatorForAll('input[type="radio"]');
  private readonly labels = this.locatorForAll("label");

  async getSelectedValue(): Promise<string | null> {
    for (const radio of await this.inputs()) {
      if (await radio.getProperty<boolean>("checked")) {
        return radio.getProperty<string>("value");
      }
    }
    return null;
  }

  async selectByLabel(text: string | RegExp): Promise<void> {
    for (const lbl of await this.labels()) {
      const content = (await lbl.text()).trim();
      const matched = typeof text === "string" ? content.includes(text) : text.test(content);
      if (matched) {
        await lbl.click();
        return;
      }
    }
    throw new Error(`FastRadioGroupFieldHarness: no option matching ${String(text)}`);
  }
}

/** Angular CDK `ComponentHarness` for `<fast-slider>`. */
export class FastSliderHarness extends ComponentHarness {
  static hostSelector = "fast-slider";

  private readonly thumbs = this.locatorForAll('[role="slider"]');

  async getValues(): Promise<number[]> {
    const list = await this.thumbs();
    return Promise.all(list.map(async (t) => Number((await t.getAttribute("aria-valuenow")) ?? 0)));
  }

  async isDisabled(): Promise<boolean> {
    const first = (await this.thumbs())[0];
    return first ? (await first.getAttribute("aria-disabled")) === "true" : false;
  }
}

/** Angular CDK `ComponentHarness` for `<fast-rating>`. */
export class FastRatingHarness extends ComponentHarness {
  static hostSelector = "fast-rating";

  private readonly stars = this.locatorForAll('[role="radio"]');

  async getStarCount(): Promise<number> {
    return (await this.stars()).length;
  }

  async getValue(): Promise<number> {
    const list = await this.stars();
    for (let i = 0; i < list.length; i++) {
      if ((await list[i]!.getAttribute("aria-checked")) === "true") return i + 1;
    }
    return 0;
  }

  async rate(star: number): Promise<void> {
    const list = await this.stars();
    const target = list[star - 1];
    if (!target) throw new Error(`FastRatingHarness: star ${star} out of bounds`);
    await target.click();
  }
}

/** Angular CDK `ComponentHarness` for `<fast-date-input>`. */
export class FastDateInputHarness extends ComponentHarness {
  static hostSelector = "fast-date-input";

  private readonly segments = this.locatorForAll('[role="spinbutton"]');

  async getSegmentTexts(): Promise<string[]> {
    return Promise.all((await this.segments()).map(async (s) => (await s.text()).trim()));
  }
}

/** Angular CDK `ComponentHarness` for `<fast-tree-table>`. */
export class FastTreeTableHarness extends ComponentHarness {
  static hostSelector = "fast-tree-table";

  private readonly rows = this.locatorForAll('tbody tr[role="row"]');

  async getVisibleRowCount(): Promise<number> {
    return (await this.rows()).length;
  }

  async toggleExpandAt(rowIndex: number): Promise<void> {
    const btns = await this.locatorForAll(`tbody tr[role="row"]:nth-child(${rowIndex + 1}) button[aria-expanded]`)();
    const btn = btns[0];
    if (!btn) throw new Error(`FastTreeTableHarness: row ${rowIndex} has no expand button`);
    await btn.click();
  }
}

/** Angular CDK `ComponentHarness` for `<fast-breadcrumbs>`. */
export class FastBreadcrumbHarness extends ComponentHarness {
  static hostSelector = "fast-breadcrumbs";

  private readonly items = this.locatorForAll("li");

  async getItemTexts(): Promise<string[]> {
    return Promise.all((await this.items()).map(async (item) => (await item.text()).trim()));
  }
}

/** Angular CDK `ComponentHarness` for `<fast-stepper>`. */
export class FastStepperHarness extends ComponentHarness {
  static hostSelector = "fast-stepper";

  private readonly steps = this.locatorForAll("li");

  async getStepCount(): Promise<number> {
    return (await this.steps()).length;
  }

  async getCurrentStepText(): Promise<string | null> {
    const current = await this.locatorForOptional('[aria-current="step"]')();
    return current ? (await current.text()).trim() : null;
  }
}

/** Angular CDK `ComponentHarness` for `<fast-tooltip>`. */
export class FastTooltipHarness extends ComponentHarness {
  static hostSelector = "fast-tooltip";

  private readonly trigger = this.locatorForOptional("span, button, a, [tabindex]");
  private readonly docRoot = this.documentRootLocatorFactory();

  async show(): Promise<void> {
    await ((await this.trigger()) ?? (await this.host())).hover();
  }

  async hide(): Promise<void> {
    await ((await this.trigger()) ?? (await this.host())).mouseAway();
  }

  async getTooltipText(): Promise<string | null> {
    const tip = await this.docRoot.locatorForOptional('[role="tooltip"]')();
    return tip ? (await tip.text()).trim() : null;
  }
}
