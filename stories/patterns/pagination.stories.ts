import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastPaginationComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastPaginationComponent> = {
  title: "Patterns/Pagination",
  component: FastPaginationComponent,
  decorators: [moduleMetadata({ imports: [FastPaginationComponent] })],
  args: { page: 2, pageSize: 20, totalItems: 166, pageSizeOptions: [10, 20, 50] },
  render: (args) => ({
    props: args,
    template: `<fast-pagination [(page)]="page" [(pageSize)]="pageSize" [totalItems]="totalItems" [pageSizeOptions]="pageSizeOptions" />`,
  }),
};

export default meta;
type Story = StoryObj<FastPaginationComponent>;

export const Playground: Story = {};
