import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastMentionsInputComponent } from "@primecoderin/fast-ui-angular";

const USERS = [
  { id: "maya", label: "Maya Lin" },
  { id: "omar", label: "Omar Farouk" },
  { id: "priya", label: "Priya Nair" },
];

const meta: Meta<FastMentionsInputComponent> = {
  title: "Patterns/MentionsInput",
  component: FastMentionsInputComponent,
  decorators: [moduleMetadata({ imports: [FastMentionsInputComponent] })],
  args: {
    value: "Assigned to @maya for token review.",
    suggestions: USERS,
    placeholder: "Type @ to mention...",
    rows: 3,
  },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-md"><fast-mentions-input [(value)]="value" [suggestions]="suggestions" [placeholder]="placeholder" [rows]="rows" aria-label="Comments" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastMentionsInputComponent>;

export const Playground: Story = {};
