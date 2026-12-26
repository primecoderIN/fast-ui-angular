import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormAutocompleteFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormAutocompleteFieldComponent> = {
  title: "Patterns/Form fields/FormAutocompleteField",
  component: FastFormAutocompleteFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormAutocompleteFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl("Bengaluru", { nonNullable: true }),
      suggestions: ["Bengaluru", "London", "San Francisco", "Berlin"],
    },
    template: `<div class="max-w-md"><fast-form-autocomplete-field label="City" [control]="control" [suggestions]="suggestions" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormAutocompleteFieldComponent>;

export const Playground: Story = {};
