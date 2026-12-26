import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormMentionsFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormMentionsFieldComponent> = {
  title: "Patterns/Form fields/FormMentionsField",
  component: FastFormMentionsFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormMentionsFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl("cc @maya", { nonNullable: true }),
      suggestions: [
        { id: "maya", label: "Maya Lin" },
        { id: "priya", label: "Priya Nair" },
      ],
    },
    template: `<div class="max-w-md"><fast-form-mentions-field label="Reviewers" [control]="control" [suggestions]="suggestions" [rows]="2" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormMentionsFieldComponent>;

export const Playground: Story = {};
