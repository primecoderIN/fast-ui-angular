import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastQrCodeComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastQrCodeComponent> = {
  title: "Patterns/QrCode",
  component: FastQrCodeComponent,
  decorators: [moduleMetadata({ imports: [FastQrCodeComponent] })],
  args: { value: "https://github.com/primecoderIN/fast-ui-angular", size: 128 },
  render: (args) => ({
    props: args,
    template: `<fast-qr-code [value]="value" [size]="size" />`,
  }),
};

export default meta;
type Story = StoryObj<FastQrCodeComponent>;

export const Playground: Story = {};
