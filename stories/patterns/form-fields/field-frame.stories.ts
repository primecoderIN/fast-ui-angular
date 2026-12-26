import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFieldFrameComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastFieldFrameComponent> = {
  title: "Patterns/Form fields/FieldFrame",
  component: FastFieldFrameComponent,
  decorators: [moduleMetadata({ imports: [FastFieldFrameComponent] })],
  args: { label: "API endpoint", hint: "Must use HTTPS in production.", required: true, errorMessage: "" },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-md">
        <fast-field-frame [label]="label" [hint]="hint" [required]="required" [errorMessage]="errorMessage">
          <input
            type="url"
            placeholder="https://api.example.com"
            class="h-10.5 w-full rounded-md border border-line bg-surface px-3 text-body-sm text-fg focus:border-primary focus:outline-none"
          />
        </fast-field-frame>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFieldFrameComponent>;

export const Playground: Story = {};
export const Invalid: Story = { args: { errorMessage: "A valid HTTPS URL is required." } };
