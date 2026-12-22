"use client";

import { useState, type ReactNode } from "react";
import {
  AgentAvatarGroup,
  AgentTaskList,
  Avatar,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ChatComposer,
  ChipGroup,
  Gauge,
  LineChart,
  SegmentedControl,
  StatCard,
  Switch,
  toast,
  VoiceOrb,
  type VoiceState,
} from "neev";

const MONTHS = [
  { month: "May", revenue: 312, target: 300 },
  { month: "Jun", revenue: 298, target: 310 },
  { month: "Jul", revenue: 356, target: 325 },
  { month: "Aug", revenue: 341, target: 340 },
  { month: "Sep", revenue: 389, target: 355 },
  { month: "Oct", revenue: 402, target: 370 },
  { month: "Nov", revenue: 455, target: 385 },
  { month: "Dec", revenue: 482, target: 400 },
];

const SAYS: Record<string, string> = {
  idle: "Tap to talk",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

/** Real components at work, not pictures of them: everything here can be used. */
export function Showcase() {
  const [voice, setVoice] = useState<VoiceState>("listening");
  const [status, setStatus] = useState(["paid"]);
  return (
    <div className="bento">
      <StatCard
        highlight
        className="bento__stat"
        label="Revenue in December"
        value="₹4,82,300"
        change={8.4}
        changeLabel="vs November"
        icon="rupee"
        trend={MONTHS.map((m) => m.revenue)}
      />
      <Card className="bento__chart">
        <CardHeader title="Revenue against target" description="Ahead of the plan since July." action={<Badge tone="success">On track</Badge>} />
        <LineChart
          data={MONTHS}
          x="month"
          series={[
            { key: "revenue", label: "Revenue" },
            { key: "target", label: "Target", color: "var(--nv-chart-3)", dashed: true },
          ]}
          title="Revenue and target by month"
          description="Revenue has stayed above the target since July."
          hideCaption
          format={(v) => `₹${v}k`}
          height={390}
          area
        />
      </Card>
      <Card className="bento__gauge">
        <CardHeader title="December goals" />
        <Gauge
          label="December goals"
          centre="3/4"
          rings={[
            { label: "Revenue", value: 0.88, display: "88%" },
            { label: "Orders", value: 1, display: "Done" },
            { label: "New customers", value: 0.62, display: "62%" },
          ]}
        />
      </Card>
      <Card className="bento__agent">
        <CardHeader
          title="Restock run"
          description="Two agents, one plan you can follow."
          action={
            <AgentAvatarGroup
              agents={[
                { name: "Kavi", shape: "petal", color: "rose" },
                { name: "Tara", shape: "gem", color: "sky" },
              ]}
            />
          }
        />
        <AgentTaskList
          tasks={[
            { id: "1", label: "Find what is running low", status: "done", owner: "Kavi" },
            { id: "2", label: "Compare supplier prices", status: "done", owner: "Kavi" },
            { id: "3", label: "Draft the reorder emails", status: "doing", owner: "Tara" },
            { id: "4", label: "Ask Meera to approve", status: "todo" },
          ]}
        />
      </Card>
      <Card className="bento__voice">
        <VoiceOrb state={voice} name="Neev" />
        <p className="bento__say" aria-live="polite">
          {SAYS[voice]}
        </p>
        <SegmentedControl
          label="Voice state"
          size="sm"
          value={voice}
          onValueChange={(v) => setVoice(v as VoiceState)}
          options={[
            { value: "listening", label: "Listen" },
            { value: "thinking", label: "Think" },
            { value: "speaking", label: "Speak" },
          ]}
        />
      </Card>
      <Card className="bento__order">
        <CardHeader title="Order NV-4821" action={<Badge tone="warning">Packing</Badge>} />
        <CardBody>
          <div className="bento__person">
            <Avatar name="Ananya Iyer" />
            <div>
              <strong>Ananya Iyer</strong>
              <span>Kantha quilt, double</span>
            </div>
          </div>
          <Switch label="Send tracking emails" defaultChecked />
        </CardBody>
        <Button variant="primary" onClick={() => toast.success("Order shipped", { description: "Ananya will get a tracking email." })}>
          Mark as shipped
        </Button>
      </Card>
      <div className="bento__compose">
        <ChipGroup
          label="Filter by status"
          value={status}
          onValueChange={setStatus}
          options={[
            { value: "paid", label: "Paid", count: 128 },
            { value: "pending", label: "Pending", count: 13 },
            { value: "shipped", label: "Shipped", count: 96 },
          ]}
        />
        <ChatComposer onSend={(text) => toast("Sent to Neev", { description: text || "Your files" })} placeholder="Ask about orders, stock or customers" />
      </div>
    </div>
  );
}

/** A component shown as a picture: nobody can tab into it, and screen readers skip it. */
export function Still({ children }: { children: ReactNode }) {
  return (
    <div className="still" inert aria-hidden="true">
      <div className="still__inner">{children}</div>
    </div>
  );
}
