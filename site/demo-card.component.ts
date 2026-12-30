import { ChangeDetectionStrategy, Component, computed, inject, input } from "@angular/core";
import { FastCardComponent, FastTagComponent } from "@primecoderin/fast-ui-angular";
import { SitePlaygroundFilterService } from "./playground-filter.service";

export type DemoEntry = "main" | "/forms" | "/pickers-forms" | "/charts" | "/editor" | "/editor-forms" | "/signals";

@Component({
  selector: "site-demo-card",
  imports: [FastCardComponent, FastTagComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (visible()) {
      <fast-card padding="large" [className]="cardClass()">
        <div class="flex flex-wrap items-start justify-between gap-2 border-b border-line-subtle pb-3">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="m-0 text-body font-semibold text-fg">{{ title() }}</h3>
              <fast-tag [tone]="entry() === 'main' ? 'neutral' : 'brand'" size="small">
                {{ entry() === "main" ? "@primecoderin/fast-ui-angular" : entry() }}
              </fast-tag>
            </div>
            @if (description()) {
              <p class="m-0 mt-1 text-caption text-fg-secondary">{{ description() }}</p>
            }
            @if (badges().length > 0) {
              <div class="mt-2 flex flex-wrap gap-1.5">
                @for (b of badges(); track b) {
                  <code
                    class="rounded-sm border border-line-subtle bg-faint px-1.5 py-0.5 font-mono text-micro text-fg-body"
                  >
                    {{ b }}
                  </code>
                }
              </div>
            }
          </div>
        </div>
        <div class="flex min-w-0 flex-col gap-3">
          <ng-content />
        </div>
      </fast-card>
    }
  `,
})
export class SiteDemoCardComponent {
  private readonly filter = inject(SitePlaygroundFilterService);

  readonly title = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly badges = input<readonly string[]>([]);
  readonly entry = input<DemoEntry>("main");
  readonly span = input<1 | 2>(1);
  readonly className = input<string>("");

  protected readonly cardClass = computed(() =>
    ["min-w-0 gap-4 bg-surface shadow-card", this.span() === 2 ? "xl:col-span-2" : "", this.className()]
      .filter(Boolean)
      .join(" "),
  );

  protected readonly visible = computed(() => {
    const q = this.filter.query().trim().toLowerCase();
    if (!q) return true;
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
    const nq = norm(q);
    const stem = nq.replace(/^fast/, "").replace(/(component|directive|service|harness)$/, "");
    const haystack = [this.title(), this.description() ?? "", this.entry(), ...this.badges()];
    return haystack.some((text) => {
      const lower = text.toLowerCase();
      if (lower.includes(q)) return true;
      const nt = norm(text);
      if (nq.length > 0 && nt.includes(nq)) return true;
      if (stem.length >= 2 && nt.includes(stem)) return true;
      return false;
    });
  });
}
