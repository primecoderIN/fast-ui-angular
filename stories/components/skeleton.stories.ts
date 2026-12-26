import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import {
  FastSkeletonCardComponent,
  FastSkeletonItemComponent,
  FastSkeletonTableComponent,
  FastSkeletonTextComponent,
} from "@primecoderin/fast-ui-angular";

const meta: Meta<FastSkeletonItemComponent> = {
  title: "Components/Skeleton",
  component: FastSkeletonItemComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FastSkeletonItemComponent,
        FastSkeletonTextComponent,
        FastSkeletonCardComponent,
        FastSkeletonTableComponent,
      ],
    }),
  ],
  render: () => ({
    template: `
      <div class="flex max-w-2xl flex-col gap-5">
        <fast-skeleton-item width="60%" height="1rem" />
        <fast-skeleton-text [lines]="3" />
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <fast-skeleton-card [lines]="3" />
          <fast-skeleton-table [rows]="3" [columns]="3" />
        </div>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastSkeletonItemComponent>;

export const Playground: Story = {};
