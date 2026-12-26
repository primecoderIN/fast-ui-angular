import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormCardChoiceFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormCardChoiceFieldComponent> = {
  title: "Patterns/Form fields/FormCardChoiceField",
  component: FastFormCardChoiceFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormCardChoiceFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl<string | string[]>("priority", { nonNullable: true }),
      options: [
        { value: "standard", title: "Standard", description: "Business hours" },
        { value: "priority", title: "24/7 SLA", description: "Dedicated support" },
      ],
    },
    template: `<div class="max-w-xl"><fast-form-card-choice-field label="Support tier" [control]="control" [options]="options" [columns]="2" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormCardChoiceFieldComponent>;

export const Playground: Story = {};
