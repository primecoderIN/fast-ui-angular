import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import {
  FastButtonComponent,
  FastCodeBlockComponent,
  FastMessageBubbleComponent,
  FastMessageScrollerComponent,
  FastPromptInputComponent,
  FastPromptSuggestionsComponent,
  FastTraceComponent,
  type PromptSuggestion,
  type TraceStep,
} from "@primecoderin/fast-ui-angular";

const STEPS: readonly TraceStep[] = [
  { id: "1", title: "Inspect MCP catalog", status: "success", duration: "42ms", detail: "Loaded 186 components" },
  { id: "2", title: "Validate Angular template", status: "success", duration: "18ms", detail: "Zero invalid bindings" },
  { id: "3", title: "Stream response", status: "running", detail: "Generating signal-first component snippet" },
];

const SUGGESTIONS: readonly PromptSuggestion[] = [
  { id: "s1", label: "Build a Signal Form", description: "Bind [formField] to Fast UI inputs" },
  { id: "s2", label: "Add a DataTable", description: "Filterable, sortable & column-toggleable" },
];

const SAMPLE_CODE = `import { FastButtonComponent } from "@primecoderin/fast-ui-angular";\n\n@Component({\n  imports: [FastButtonComponent],\n  template: \`<fast-button loading>Saving...</fast-button>\`,\n})\nexport class SaveActionComponent {}`;

const meta: Meta<FastMessageBubbleComponent> = {
  title: "Patterns/AiChat",
  component: FastMessageBubbleComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FastButtonComponent,
        FastMessageBubbleComponent,
        FastMessageScrollerComponent,
        FastPromptInputComponent,
        FastPromptSuggestionsComponent,
        FastCodeBlockComponent,
        FastTraceComponent,
      ],
    }),
  ],
  render: () => ({
    props: { steps: STEPS, code: SAMPLE_CODE, suggestions: SUGGESTIONS },
    template: `
      <div class="flex max-w-2xl flex-col gap-3">
        <fast-message-scroller [height]="420" aria-label="AI assistant conversation">
          <fast-message-bubble role="system">Session started · Angular 22</fast-message-bubble>
          <fast-message-bubble role="user" author="You" timestamp="14:02">
            Show me a signal-based loading button using fast-ui-angular.
          </fast-message-bubble>
          <fast-message-bubble role="assistant" author="Assistant" timestamp="14:02" streaming>
            <div class="flex flex-col gap-3">
              <fast-trace title="Reasoning trace" [steps]="steps" />
              <p class="m-0">Use the canonical <code>loading</code> boolean attribute:</p>
              <fast-code-block
                filename="save-action.component.ts"
                language="ts"
                [code]="code"
                [highlightLines]="[5]"
              />
            </div>
          </fast-message-bubble>
        </fast-message-scroller>
        <fast-prompt-suggestions [items]="suggestions" variant="pills" />
        <fast-prompt-input placeholder="Ask a follow-up question..." />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastMessageBubbleComponent>;

/** Full AI conversation composition with message bubbles, reasoning trace, code block, and scroller. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("log", { name: "AI assistant conversation" })).toBeVisible();
    await expect(canvas.getByText("Reasoning trace")).toBeVisible();
    await expect(canvas.getByText("save-action.component.ts")).toBeVisible();
  },
};

/** Direct / team messaging with image avatars (`avatarSrc`), explicit `align`, and `slot="actions"`. */
export const TeamChat: Story = {
  render: () => ({
    props: {
      avatarA:
        "data:image/svg+xml;utf8," +
        encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#4f46e5"/><text x="32" y="40" font-size="24" text-anchor="middle" fill="#fff" font-family="sans-serif">ML</text></svg>`,
        ),
      avatarB:
        "data:image/svg+xml;utf8," +
        encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#059669"/><text x="32" y="40" font-size="24" text-anchor="middle" fill="#fff" font-family="sans-serif">PN</text></svg>`,
        ),
    },
    template: `
      <div class="max-w-xl">
        <fast-message-scroller [height]="320" aria-label="Team conversation">
          <fast-message-bubble align="start" author="Maya Lin" timestamp="14:10" [avatarSrc]="avatarA">
            Production build time dropped from minutes to seconds after removing the lucide barrel!
            <div slot="actions" class="flex gap-1">
              <fast-button variant="subtle" size="small">Reply</fast-button>
            </div>
          </fast-message-bubble>
          <fast-message-bubble align="end" author="Priya Nair" timestamp="14:11" [avatarSrc]="avatarB">
            Nice — shipping the release right now.
          </fast-message-bubble>
        </fast-message-scroller>
      </div>
    `,
  }),
};

/** Starter prompt cards (`<fast-prompt-suggestions variant="cards">`) paired with a streaming-aware `<fast-prompt-input>`. */
export const PromptComposer: Story = {
  render: () => ({
    props: { suggestions: SUGGESTIONS },
    template: `
      <div class="flex max-w-xl flex-col gap-3">
        <fast-prompt-suggestions [items]="suggestions" variant="cards" />
        <fast-prompt-input placeholder="Describe the Angular screen you want to build...">
          <span slot="footer" class="text-caption text-fg-secondary">Angular 22 · Signals</span>
        </fast-prompt-input>
      </div>
    `,
  }),
};
