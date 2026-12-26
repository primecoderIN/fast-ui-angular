import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormTimeInputFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormTimeInputFieldComponent> = {
  title: "Patterns/Form fields/FormTimeInputField",
  component: FastFormTimeInputFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormTimeInputFieldComponent] })],
  render: () => ({
    props: { control: new FormControl("02:00", { nonNullable: true }) },
    template: `<div class="max-w-sm"><fast-form-time-input-field label="Maintenance window" [control]="control" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormTimeInputFieldComponent>;

export const Playground: Story = {};
