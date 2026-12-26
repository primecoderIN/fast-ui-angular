import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastCodeSnippetComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastCodeSnippetComponent> = {
  title: "Components/CodeSnippet",
  component: FastCodeSnippetComponent,
  decorators: [moduleMetadata({ imports: [FastCodeSnippetComponent] })],
  args: {
    code: "npm install @primecoderin/fast-ui-angular @angular/cdk",
    language: "bash",
  },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-xl"><fast-code-snippet [code]="code" [language]="language" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastCodeSnippetComponent>;

export const Playground: Story = {};

export const MultilineTypeScript: Story = {
  args: {
    language: "ts",
    code: `import { provideFastUi } from "@primecoderin/fast-ui-angular";\n\nexport const appConfig = {\n  providers: [provideFastUi({ themeMode: "light", direction: "ltr" })],\n};`,
  },
};
