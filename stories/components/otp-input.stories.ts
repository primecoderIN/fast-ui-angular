import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastOtpInputComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastOtpInputComponent> = {
  title: "Components/OtpInput",
  component: FastOtpInputComponent,
  decorators: [moduleMetadata({ imports: [FastOtpInputComponent] })],
  args: { value: "482910", length: 6, disabled: false },
  render: (args) => ({
    props: args,
    template: `<fast-otp-input [value]="value" [length]="length" [disabled]="disabled" aria-label="Verification code" />`,
  }),
};

export default meta;
type Story = StoryObj<FastOtpInputComponent>;

export const Playground: Story = {};
export const FourDigits: Story = { args: { value: "1234", length: 4 } };
