import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Bold, Italic, Underline } from "lucide";
import {
  FastToolbarButtonComponent,
  FastToolbarComponent,
  FastToolbarSeparatorComponent,
} from "@primecoderin/fast-ui-angular";

const meta: Meta<FastToolbarComponent> = {
  title: "Patterns/Toolbar",
  component: FastToolbarComponent,
  decorators: [
    moduleMetadata({ imports: [FastToolbarComponent, FastToolbarButtonComponent, FastToolbarSeparatorComponent] }),
  ],
  render: () => ({
    props: { boldIcon: Bold, italicIcon: Italic, underlineIcon: Underline },
    template: `
      <fast-toolbar aria-label="Editor toolbar">
        <fast-toolbar-button [icon]="boldIcon" [pressed]="true" aria-label="Bold" />
        <fast-toolbar-button [icon]="italicIcon" aria-label="Italic" />
        <fast-toolbar-separator />
        <fast-toolbar-button [icon]="underlineIcon" aria-label="Underline" />
      </fast-toolbar>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastToolbarComponent>;

export const Playground: Story = {};
