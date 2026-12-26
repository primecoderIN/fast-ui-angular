import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormTagsInputFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormTagsInputFieldComponent> = {
  title: "Patterns/Form fields/FormTagsInputField",
  component: FastFormTagsInputFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormTagsInputFieldComponent] })],
  render: () => ({
    props: { control: new FormControl<string[]>(["angular-22", "a11y"], { nonNullable: true }) },
    template: `<div class="max-w-md"><fast-form-tags-input-field label="Labels" [control]="control" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormTagsInputFieldComponent>;

export const Playground: Story = {};
