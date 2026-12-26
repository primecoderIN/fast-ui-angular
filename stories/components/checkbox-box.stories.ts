import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastCheckboxBoxComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastCheckboxBoxComponent> = {
  title: "Components/CheckboxBox",
  component: FastCheckboxBoxComponent,
  decorators: [moduleMetadata({ imports: [FastCheckboxBoxComponent] })],
  args: { checked: true, indeterminate: false, disabled: false, invalid: false },
  render: (args) => ({
    props: args,
    template: `<fast-checkbox-box [checked]="checked" [indeterminate]="indeterminate" [disabled]="disabled" [invalid]="invalid" aria-label="Select row" />`,
  }),
};

export default meta;
type Story = StoryObj<FastCheckboxBoxComponent>;

export const Playground: Story = {};

export const States: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <fast-checkbox-box [checked]="false" aria-label="Unchecked" />
        <fast-checkbox-box [checked]="true" aria-label="Checked" />
        <fast-checkbox-box [indeterminate]="true" aria-label="Indeterminate" />
        <fast-checkbox-box [invalid]="true" aria-label="Invalid" />
        <fast-checkbox-box [disabled]="true" [checked]="true" aria-label="Disabled checked" />
      </div>
    `,
  }),
};
