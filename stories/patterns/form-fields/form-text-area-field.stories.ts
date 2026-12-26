import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormTextAreaFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormTextAreaFieldComponent> = {
  title: "Patterns/Form fields/FormTextAreaField",
  component: FastFormTextAreaFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormTextAreaFieldComponent] })],
  render: () => ({
    props: { control: new FormControl("Enterprise portal built on fast-ui-angular.", { nonNullable: true }) },
    template: `<div class="max-w-md"><fast-form-text-area-field label="Summary" [control]="control" [rows]="3" [showCount]="true" [maxLength]="200" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormTextAreaFieldComponent>;

export const Playground: Story = {};
