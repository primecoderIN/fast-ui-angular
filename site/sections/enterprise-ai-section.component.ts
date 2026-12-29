import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import {
  FastAffixComponent,
  FastAutoFocusDirective,
  FastBackToTopComponent,
  FastButtonComponent,
  FastCodeBlockComponent,
  FastHighlightDirective,
  FastInputDirective,
  FastKeyFilterDirective,
  FastMessageBubbleComponent,
  FastMessageScrollerComponent,
  FastPromptInputComponent,
  FastPromptSuggestionsComponent,
  FastReorderListComponent,
  FastSensitiveDirective,
  FastTextFieldComponent,
  FastTooltipDirective,
  FastTraceComponent,
  FastWatermarkComponent,
  type PromptSuggestion,
  type ReorderItem,
  type TraceStep,
} from "@primecoderin/fast-ui-angular";
import { SiteDemoCardComponent } from "../demo-card.component";

@Component({
  selector: "site-enterprise-ai-section",
  imports: [
    SiteDemoCardComponent,
    FastAffixComponent,
    FastAutoFocusDirective,
    FastBackToTopComponent,
    FastButtonComponent,
    FastCodeBlockComponent,
    FastHighlightDirective,
    FastInputDirective,
    FastKeyFilterDirective,
    FastMessageBubbleComponent,
    FastMessageScrollerComponent,
    FastPromptInputComponent,
    FastPromptSuggestionsComponent,
    FastReorderListComponent,
    FastSensitiveDirective,
    FastTextFieldComponent,
    FastTooltipDirective,
    FastTraceComponent,
    FastWatermarkComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <site-demo-card
        title="AI Chat UI: MessageScroller, MessageBubble, PromptInput, PromptSuggestions, CodeBlock & Trace"
        description="Streaming assistant messages, starter prompt pills, auto-growing prompt composer, copyable syntax code blocks, and expandable tool traces."
        [badges]="[
          'fast-message-scroller',
          'fast-message-bubble',
          'fast-prompt-input',
          'fast-prompt-suggestions',
          'fast-code-block',
          'fast-trace',
        ]"
        className="lg:col-span-2"
      >
        <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div class="flex flex-col gap-3">
            <fast-message-scroller
              aria-label="AI assistant conversation"
              className="max-h-72 rounded-md border border-line bg-faint p-3"
            >
              <fast-message-bubble role="user" author="You" timestamp="10:41">
                Show me an accessible DataTable with declarative columns and CSV export.
              </fast-message-bubble>
              <fast-message-bubble role="assistant" author="Fast UI Copilot" timestamp="10:41" [streaming]="true">
                Use &lt;fast-data-table filterable multiSort columnToggleable exportable&gt; with &lt;fast-column&gt;
                children — zero third-party grid dependencies.
              </fast-message-bubble>
              @for (msg of sentPrompts(); track $index) {
                <fast-message-bubble role="user" author="You" timestamp="Now">{{ msg }}</fast-message-bubble>
              }
            </fast-message-scroller>
            <fast-prompt-suggestions
              [items]="promptSuggestions"
              variant="pills"
              (selected)="promptDraft.set($event.prompt ?? $event.label)"
            />
            <fast-prompt-input
              [(value)]="promptDraft"
              placeholder="Ask Fast UI Copilot..."
              (submitted)="onPromptSubmit($event)"
            />
          </div>
          <div class="flex flex-col gap-3">
            <fast-trace title="Agent execution trace" [steps]="traceSteps" />
            <fast-code-block
              filename="projects-table.component.html"
              language="html"
              [code]="sampleCode"
              [highlightLines]="[2, 3]"
            />
          </div>
        </div>
      </site-demo-card>

      <site-demo-card
        title="Enterprise Admin: ReorderList, Watermark, Affix & BackToTop"
        description="Accessible drag-and-keyboard list reordering, SVG security watermark overlay, sticky affix, and scroll-to-top."
        [badges]="['fast-reorder-list', 'fast-watermark', 'fast-affix', 'fast-back-to-top']"
      >
        <fast-reorder-list [(items)]="reorderItems" aria-label="Deployment pipeline stages" />
        <fast-watermark text="CONFIDENTIAL · INTERNAL" className="rounded-md border border-line bg-faint p-4">
          <div class="text-body-sm font-medium text-fg">Q4 Enterprise Architecture Review</div>
          <p class="m-0 mt-1 text-caption text-fg-secondary">
            Zero-dependency SVG pattern overlay protecting sensitive financial or compliance views.
          </p>
        </fast-watermark>
        <div class="flex items-center justify-between gap-3 rounded-md border border-line-subtle bg-faint px-3 py-2">
          <fast-affix>
            <span class="text-caption font-semibold text-primary-text">Affix sticky banner ready</span>
          </fast-affix>
          <fast-back-to-top position="static" [alwaysVisible]="true" aria-label="Back to top demo" />
        </div>
      </site-demo-card>

      <site-demo-card
        title="Utility & Native Element Directives"
        description="Zero-bloat standalone directives for privacy masking, DOM-safe highlighting, key filtering, tooltips, and styled native inputs."
        [badges]="['fastSensitive', 'fastHighlight', 'fastKeyFilter', 'fastAutoFocus', 'fastTooltip', 'fastInput']"
      >
        <div class="flex flex-col gap-3">
          <div
            class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-faint px-3 py-2.5"
          >
            <span class="text-caption font-medium text-fg-secondary">API Secret (click to reveal):</span>
            <span
              [fastSensitive]="true"
              [revealOnClick]="true"
              class="cursor-pointer rounded-sm bg-surface px-2 py-0.5 font-mono text-caption text-fg"
            >
              sk_live_fast_ui_2026_98a4
            </span>
          </div>

          <div class="flex flex-col gap-2 rounded-md border border-line bg-faint p-3">
            <fast-text-field label="Highlight term" [(value)]="highlightQuery" placeholder="Type e.g. Signals" />
            <p
              class="m-0 text-body-sm text-fg-body"
              [fastHighlight]="highlightQuery()"
              fastHighlightText="Fast UI Angular pairs Angular Signals, CDK A11y, and Tailwind CSS 4 tokens."
            ></p>
          </div>

          <div class="flex flex-col gap-1">
            <label for="pg-keyfilter-int" class="text-caption font-medium text-fg">
              Integer-only native input (<code class="font-mono">fastInput fastKeyFilter="int"</code>)
            </label>
            <div class="flex items-center gap-2">
              <input
                id="pg-keyfilter-int"
                type="text"
                fastInput
                size="small"
                [fastAutoFocus]="false"
                fastKeyFilter="int"
                placeholder="Digits only (letters blocked)..."
              />
              <fast-button
                variant="secondary"
                size="small"
                fastTooltip="Zero-wrapper CDK tooltip attached directly via [fastTooltip]"
              >
                Tooltip directive
              </fast-button>
            </div>
          </div>
        </div>
      </site-demo-card>
    </div>
  `,
})
export class SiteEnterpriseAiSectionComponent {
  protected readonly traceSteps: readonly TraceStep[] = [
    { id: "1", title: "Inspect MCP catalog", status: "success", duration: "14ms", detail: "186 components loaded" },
    { id: "2", title: "Validate Angular template", status: "success", duration: "6ms", detail: "0 invalid bindings" },
    { id: "3", title: "Generate snippet", status: "running", detail: "Streaming declarative columns" },
  ];

  protected readonly promptSuggestions: readonly PromptSuggestion[] = [
    { id: "s1", label: "Signal Form example", prompt: "Show an Angular 22 [formField] example" },
    { id: "s2", label: "Dark subtree theme", prompt: "How do I scope data-theme='dark' on a card?" },
  ];

  protected readonly promptDraft = signal("");
  protected readonly sentPrompts = signal<readonly string[]>([]);

  protected onPromptSubmit(text: string): void {
    this.sentPrompts.update((list) => [...list, text]);
  }

  protected readonly sampleCode = `<fast-data-table [rows]="rows" filterable multiSort exportable>
  <fast-column key="name" header="Project" sortable filterable pinned="start" />
  <fast-column key="owner" header="Owner" sortable />
</fast-data-table>`;

  protected readonly reorderItems = signal<readonly ReorderItem[]>([
    { id: "build", label: "Build 17 APF bundles", description: "FESM2022 + strict .d.ts" },
    { id: "a11y", label: "Chromium WCAG AA audit", description: "Light, Dark & RTL" },
    { id: "publish", label: "Publish to npm", description: "Library + MCP server" },
  ]);

  protected readonly highlightQuery = signal("Signals");
}
