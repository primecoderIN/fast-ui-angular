import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormTransferListFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormTransferListFieldComponent> = {
  title: "Patterns/Form fields/FormTransferListField",
  component: FastFormTransferListFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormTransferListFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl<string[]>(["forms", "charts"], { nonNullable: true }),
      items: [
        { id: "forms", label: "Reactive Forms (/forms)" },
        { id: "charts", label: "SVG Charts (/charts)" },
        { id: "editor", label: "TipTap Editor (/editor)" },
        { id: "signals", label: "Signals (/signals)" },
      ],
    },
    template: `<div class="max-w-2xl"><fast-form-transfer-list-field label="Enabled modules" [control]="control" [items]="items" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormTransferListFieldComponent>;

export const Playground: Story = {};
