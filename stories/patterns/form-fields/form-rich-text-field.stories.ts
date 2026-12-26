import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormRichTextFieldComponent } from "@primecoderin/fast-ui-angular/editor-forms";

const meta: Meta<FastFormRichTextFieldComponent> = {
  title: "Patterns/Form fields/FormRichTextField",
  component: FastFormRichTextFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormRichTextFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl("<p>Shipped 166 standalone Angular components.</p>", {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    template: `<div class="max-w-2xl"><fast-form-rich-text-field label="Release Notes" hint="Bound to Angular FormControl." [control]="control" [required]="true" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormRichTextFieldComponent>;

export const Playground: Story = {};
