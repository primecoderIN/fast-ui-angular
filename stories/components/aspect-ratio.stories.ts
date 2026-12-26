import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastAspectRatioComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastAspectRatioComponent> = {
  title: "Components/AspectRatio",
  component: FastAspectRatioComponent,
  decorators: [moduleMetadata({ imports: [FastAspectRatioComponent] })],
  args: { ratio: 16 / 9 },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-md">
        <fast-aspect-ratio [ratio]="ratio" className="overflow-hidden rounded-lg border border-line bg-primary-pale">
          <div class="flex size-full items-center justify-center text-body-sm font-semibold text-primary-text">
            {{ ratio | number:'1.0-2' }} aspect ratio
          </div>
        </fast-aspect-ratio>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastAspectRatioComponent>;

export const Playground: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-md">
        <fast-aspect-ratio [ratio]="ratio" className="overflow-hidden rounded-lg border border-line bg-primary-pale">
          <div class="flex size-full items-center justify-center text-body-sm font-semibold text-primary-text">
            Responsive container
          </div>
        </fast-aspect-ratio>
      </div>
    `,
  }),
};

export const Presets: Story = {
  render: () => ({
    template: `
      <div class="grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
        <fast-aspect-ratio [ratio]="16 / 9" className="rounded-md border border-line bg-subtle">
          <div class="flex size-full items-center justify-center text-caption text-fg-secondary">16 : 9</div>
        </fast-aspect-ratio>
        <fast-aspect-ratio [ratio]="4 / 3" className="rounded-md border border-line bg-subtle">
          <div class="flex size-full items-center justify-center text-caption text-fg-secondary">4 : 3</div>
        </fast-aspect-ratio>
        <fast-aspect-ratio [ratio]="1" className="rounded-md border border-line bg-subtle">
          <div class="flex size-full items-center justify-center text-caption text-fg-secondary">1 : 1</div>
        </fast-aspect-ratio>
      </div>
    `,
  }),
};
