import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormColorFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormColorFieldComponent> = {
  title: "Patterns/Form fields/FormColorField",
  component: FastFormColorFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormColorFieldComponent] })],
  render: () => ({
    props: { control: new FormControl("#00c5c1", { nonNullable: true }) },
    template: `<fast-form-color-field label="Brand accent" [control]="control" />`,
  }),
};

export default meta;
type Story = StoryObj<FastFormColorFieldComponent>;

export const Playground: Story = {};
