import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormRatingFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormRatingFieldComponent> = {
  title: "Patterns/Form fields/FormRatingField",
  component: FastFormRatingFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormRatingFieldComponent] })],
  render: () => ({
    props: { control: new FormControl(5, { nonNullable: true }) },
    template: `<fast-form-rating-field label="Priority rating" [control]="control" [max]="5" />`,
  }),
};

export default meta;
type Story = StoryObj<FastFormRatingFieldComponent>;

export const Playground: Story = {};
