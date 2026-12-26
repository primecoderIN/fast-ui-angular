import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { CircleAlert, Clock, Loader, ShoppingCart, TrendingUp, UserRound } from "lucide";
import { expect, within } from "storybook/test";
import { FastStatComponent, FastStatGroupComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastStatComponent> = {
  title: "Patterns/Stat",
  component: FastStatComponent,
  decorators: [moduleMetadata({ imports: [FastStatComponent, FastStatGroupComponent] })],
  args: {
    label: "Revenue",
    value: "$12,480",
    helperText: "this month",
    delta: "+8.4% vs last month",
    trend: "up",
    sentiment: "positive",
    tone: "brand",
    icon: TrendingUp,
  },
  argTypes: {
    trend: { control: "select", options: ["up", "down", "flat"] },
    sentiment: { control: "select", options: ["positive", "negative", "neutral"] },
    tone: {
      control: "select",
      options: ["brand", "neutral", "info", "success", "warning", "error", "pending", "reserved"],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Single KPI figure with label, optional helper text, icon tile, and trend delta. Place inside `FastStatGroupComponent` to arrange cards, divided tiles, or a unified strip.",
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-70">
        <fast-stat
          [label]="label"
          [value]="value"
          [helperText]="helperText"
          [delta]="delta"
          [trend]="trend"
          [sentiment]="sentiment"
          [tone]="tone"
          [icon]="icon"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastStatComponent>;

/** Standalone metric card pairing a tabular KPI value with a trend indicator and tinted icon tile. */
export const Playground: Story = {};

/** Trend color follows `sentiment` rather than `trend` direction: rising errors are negative while falling latency is neutral/positive. */
export const Trends: Story = {
  render: () => ({
    props: { trendIcon: TrendingUp, alertIcon: CircleAlert, clockIcon: Clock },
    template: `
      <fast-stat-group aria-label="Service health" [columns]="3">
        <fast-stat
          label="Revenue"
          value="$12,480"
          [icon]="trendIcon"
          tone="brand"
          delta="+8.4% vs last month"
          trend="up"
          sentiment="positive"
        />
        <fast-stat
          label="Error rate"
          value="2.1%"
          [icon]="alertIcon"
          tone="error"
          delta="+0.6 pts vs last month"
          trend="up"
          sentiment="negative"
        />
        <fast-stat
          label="Average response"
          value="47 ms"
          [icon]="clockIcon"
          tone="neutral"
          delta="−3 ms vs last month"
          trend="down"
          sentiment="neutral"
        />
      </fast-stat-group>
    `,
  }),
};

/** Separate metric cards inside a responsive 4-column `FastStatGroupComponent` region. */
export const Cards: Story = {
  render: () => ({
    props: { cartIcon: ShoppingCart, loaderIcon: Loader, alertIcon: CircleAlert, userIcon: UserRound },
    template: `
      <fast-stat-group aria-label="Order summary" variant="cards" [columns]="4">
        <fast-stat label="Orders" value="128" helperText="this month" [icon]="cartIcon" />
        <fast-stat label="Processing" value="37" helperText="29%" [icon]="loaderIcon" tone="info" />
        <fast-stat label="Failed" value="4" helperText="in the last hour" [icon]="alertIcon" tone="error" />
        <fast-stat label="Visitors today" value="211" [icon]="userIcon" tone="reserved" />
      </fast-stat-group>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Order summary" });
    await expect(region).toBeVisible();
    await expect(within(region).getByText("128")).toBeVisible();
    await expect(within(region).getByText("211")).toBeVisible();
  },
};

/** Divided variant joins cards inside one bordered container with hairline dividers between cells. */
export const Divided: Story = {
  render: () => ({
    props: { cartIcon: ShoppingCart, loaderIcon: Loader, userIcon: UserRound },
    template: `
      <fast-stat-group aria-label="Billing overview" variant="divided" [columns]="3">
        <fast-stat label="MRR" value="$48,200" delta="+5.2%" trend="up" [icon]="cartIcon" />
        <fast-stat label="Active seats" value="1,420" helperText="across 84 orgs" [icon]="userIcon" tone="info" />
        <fast-stat label="Sync latency" value="110 ms" delta="−12 ms" trend="down" sentiment="positive" [icon]="loaderIcon" tone="success" />
      </fast-stat-group>
    `,
  }),
};

/** Strip variant renders one card split into horizontal cells with brand-colored headline figures and no icons. */
export const Strip: Story = {
  render: () => ({
    template: `
      <fast-stat-group aria-label="Project summary" variant="strip" [columns]="3">
        <fast-stat label="Open" value="24" helperText="Across all teams" />
        <fast-stat label="In progress" value="12" helperText="3 due this week" />
        <fast-stat label="Done" value="128" delta="+14 this week" trend="up" sentiment="positive" />
      </fast-stat-group>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Project summary" });
    await expect(region).toBeVisible();
    await expect(within(region).getByText("128")).toBeVisible();
  },
};
