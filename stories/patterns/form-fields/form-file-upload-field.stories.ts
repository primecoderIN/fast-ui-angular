import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormFileUploadFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormFileUploadFieldComponent> = {
  title: "Patterns/Form fields/FormFileUploadField",
  component: FastFormFileUploadFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormFileUploadFieldComponent] })],
  render: () => ({
    props: { control: new FormControl<File[]>([], { nonNullable: true }) },
    template: `<div class="max-w-lg"><fast-form-file-upload-field label="Attachments" [control]="control" [multiple]="true" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormFileUploadFieldComponent>;

export const Playground: Story = {};
