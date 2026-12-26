import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormChipGroupFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormChipGroupFieldComponent> = {
  title: "Patterns/Form fields/FormChipGroupField",
  component: FastFormChipGroupFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormChipGroupFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl<string[]>(["angular", "zoneless"], { nonNullable: true }),
      items: [
        { value: "angular", label: "Angular" },
        { value: "ssr", label: "SSR" },
        { value: "zoneless", label: "Zoneless" },
      ],
    },
    template: `<fast-form-chip-group-field label="Frameworks" [control]="control" [items]="items" [multiple]="true" />`,
  }),
};

export default meta;
type Story = StoryObj<FastFormChipGroupFieldComponent>;

export const Playground: Story = {};
