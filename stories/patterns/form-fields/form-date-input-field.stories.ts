import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormDateInputFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormDateInputFieldComponent> = {
  title: "Patterns/Form fields/FormDateInputField",
  component: FastFormDateInputFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormDateInputFieldComponent] })],
  render: () => ({
    props: { control: new FormControl("2026-12-24", { nonNullable: true }) },
    template: `<div class="max-w-sm"><fast-form-date-input-field label="Launch date" [control]="control" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormDateInputFieldComponent>;

export const Playground: Story = {};
