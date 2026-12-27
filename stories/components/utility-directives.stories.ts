import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import {
  FastAutoFocusDirective,
  FastHighlightDirective,
  FastKeyFilterDirective,
  FastSensitiveDirective,
} from "@primecoderin/fast-ui-angular";

@Component({
  selector: "sb-utility-directives-host",
  imports: [FastAutoFocusDirective, FastSensitiveDirective, FastHighlightDirective, FastKeyFilterDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-4 rounded-lg border border-line bg-surface p-4 text-body-sm">
      <div>
        <div class="mb-1 text-caption font-semibold text-fg-secondary">Sensitive blur (click to reveal)</div>
        <span [fastSensitive]="true" revealOnClick class="font-mono text-h4 font-semibold text-fg"> $48,920.50 </span>
      </div>

      <div>
        <div class="mb-1 text-caption font-semibold text-fg-secondary">Safe highlight (zero innerHTML)</div>
        <p
          class="m-0 text-fg-body"
          [fastHighlight]="query()"
          fastHighlightText="Fast UI Angular ships 184 signal-first standalone components."
        ></p>
      </div>

      <div>
        <label class="mb-1 block text-caption font-semibold text-fg-secondary" for="kf-int">
          KeyFilter (digits only) + AutoFocus
        </label>
        <input
          id="kf-int"
          type="text"
          [fastAutoFocus]="false"
          fastKeyFilter="int"
          placeholder="Numbers only"
          class="h-9 w-full rounded-md border border-line bg-surface px-3 text-body-sm text-fg outline-none focus:border-primary-active"
        />
      </div>
    </div>
  `,
})
class UtilityDirectivesHostComponent {
  protected readonly query = signal("signal-first");
}

const meta: Meta<UtilityDirectivesHostComponent> = {
  title: "Components/UtilityDirectives",
  component: UtilityDirectivesHostComponent,
  decorators: [moduleMetadata({ imports: [UtilityDirectivesHostComponent] })],
  render: () => ({ template: `<sb-utility-directives-host />` }),
};

export default meta;
type Story = StoryObj<UtilityDirectivesHostComponent>;

/** Zero-bloat directives: `fastAutoFocus`, `fastSensitive`, `fastHighlight`, and `fastKeyFilter`. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const mark = canvasElement.querySelector("mark");
    await expect(mark?.textContent).toBe("signal-first");
    const masked = canvas.getByText("$48,920.50");
    await expect(masked).toHaveAttribute("data-sensitive", "");
    await userEvent.click(masked);
    await expect(masked).not.toHaveAttribute("data-sensitive");
  },
};
