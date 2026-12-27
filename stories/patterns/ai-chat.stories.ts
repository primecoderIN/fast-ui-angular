import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import {
  FastCodeBlockComponent,
  FastMessageBubbleComponent,
  FastMessageScrollerComponent,
  FastTraceComponent,
  type TraceStep,
} from "@primecoderin/fast-ui-angular";

const STEPS: readonly TraceStep[] = [
  { id: "1", title: "Inspect MCP catalog", status: "success", duration: "42ms", detail: "Loaded 184 components" },
  { id: "2", title: "Validate Angular template", status: "success", duration: "18ms", detail: "Zero invalid bindings" },
  { id: "3", title: "Stream response", status: "running", detail: "Generating signal-first component snippet" },
];

const SAMPLE_CODE = `import { FastButtonComponent } from "@primecoderin/fast-ui-angular";\n\n@Component({\n  imports: [FastButtonComponent],\n  template: \`<fast-button loading>Saving...</fast-button>\`,\n})\nexport class SaveActionComponent {}`;

const meta: Meta<FastMessageBubbleComponent> = {
  title: "Patterns/AiChat",
  component: FastMessageBubbleComponent,
  decorators: [
    moduleMetadata({
      imports: [FastMessageBubbleComponent, FastMessageScrollerComponent, FastCodeBlockComponent, FastTraceComponent],
    }),
  ],
  render: () => ({
    props: { steps: STEPS, code: SAMPLE_CODE },
    template: `
      <div class="max-w-2xl">
        <fast-message-scroller [height]="460" aria-label="AI assistant conversation">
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
