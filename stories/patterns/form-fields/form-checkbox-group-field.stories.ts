import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormCheckboxGroupFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormCheckboxGroupFieldComponent> = {
  title: "Patterns/Form fields/FormCheckboxGroupField",
  component: FastFormCheckboxGroupFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormCheckboxGroupFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl<string[]>(["email", "slack"], { nonNullable: true }),
      options: [
        { value: "email", label: "Email" },
        { value: "slack", label: "Slack" },
      ],
    },
    template: `<fast-form-checkbox-group-field label="Channels" [control]="control" [options]="options" orientation="horizontal" />`,
  }),
};

export default meta;
type Story = StoryObj<FastFormCheckboxGroupFieldComponent>;

export const Playground: Story = {};
