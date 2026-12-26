import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastNotificationListComponent, type NotificationItem } from "@primecoderin/fast-ui-angular";

const ITEMS: NotificationItem[] = [
  {
    id: "n1",
    title: "v1.0.0 published",
    description: "All 7 APF entries compiled.",
    timestamp: "2m ago",
    tone: "success",
    read: false,
  },
  {
    id: "n2",
    title: "Theme updated",
    description: "Tenant palette synced.",
    timestamp: "12m ago",
    tone: "info",
    read: true,
  },
];

const meta: Meta<FastNotificationListComponent> = {
  title: "Patterns/NotificationList",
  component: FastNotificationListComponent,
  decorators: [moduleMetadata({ imports: [FastNotificationListComponent] })],
  args: { items: ITEMS },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-md"><fast-notification-list [items]="items" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastNotificationListComponent>;

export const Playground: Story = {};
