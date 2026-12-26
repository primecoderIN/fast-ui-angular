import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastAutocompleteComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastAutocompleteComponent> = {
  title: "Patterns/Autocomplete",
  component: FastAutocompleteComponent,
  decorators: [moduleMetadata({ imports: [FastAutocompleteComponent] })],
  args: {
    value: "Bengaluru",
    suggestions: ["Bengaluru", "London", "New York", "Berlin", "Tokyo"],
    placeholder: "Type city...",
  },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm"><fast-autocomplete [(value)]="value" [suggestions]="suggestions" [placeholder]="placeholder" aria-label="City" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastAutocompleteComponent>;

export const Playground: Story = {};
