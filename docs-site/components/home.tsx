"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import {
  AgentProgress,
  ApprovalCard,
  AttachmentTray,
  Button,
  Card,
  ChangeReview,
  ChatComposer,
  LineChart,
  Lozenge,
  SegmentedControl,
  SourceList,
  StatCard,
  StatRow,
  Table,
  toast,
  useStepRunner,
  VoiceOrb,
  type ApprovalState,
  type ChangeState,
  type VoiceState,
} from "@amanthakur/neev";
import { Cloth, type ClothPrint } from "@/app/examples/_shell/cloth";
import { daily, monthly, rupees } from "@/app/examples/dashboard/data";

const ORDERS: { print: ClothPrint; item: string; who: string; when: string; tone: "warning" | "success"; state: string; amount: string }[] = [
  { print: "indigo", item: "Indigo dabu bedsheet", who: "Kabir Mehta", when: "12 min ago", tone: "warning", state: "To pack", amount: "₹3,200" },
  { print: "madder", item: "Kantha quilt, double", who: "Ananya Iyer", when: "1 hour ago", tone: "success", state: "Shipped", amount: "₹6,800" },
  { print: "turmeric", item: "Sanganeri table runner", who: "Zoya Khan", when: "2 hours ago", tone: "success", state: "Shipped", amount: "₹1,450" },
];

/** The first thing people see: a working screen made only of Neev components. */
export function Stage() {
  const [view, setView] = useState("month");
  const year = view === "year";
  return (
    <div className="stage">
      <div className="stage__sheet">
        <header className="stage__bar">
          <strong>{year ? "2026" : "December"}</strong>
          <SegmentedControl label="Period" size="sm" value={view} onValueChange={setView} options={[{ value: "month", label: "Month" }, { value: "year", label: "Year" }]} />
        </header>
        <StatCard
          plain
          size="hero"
          label={year ? "Revenue in 2026" : "Revenue so far"}
          value={year ? "₹48,93,300" : "₹4,82,300"}
          note={year ? <><b>₹7,65,300 more</b> than the target set in January</> : <><b>₹37,400 more</b> than this point in November</>}
        />
        <LineChart
          key={view}
          data={(year ? monthly : daily) as Record<string, unknown>[]}
          x={year ? "month" : "day"}
          series={year ? [{ key: "revenue", label: "Revenue" }, { key: "target", label: "Target", color: "var(--nv-chart-rest)" }] : [{ key: "december", label: "December" }, { key: "november", label: "November", color: "var(--nv-chart-rest)" }]}
          title={year ? "Revenue and target by month" : "Revenue each day, December against November"}
          description="Revenue is ahead."
          hideCaption hideLegend hideAxis area
          ticks={year ? undefined : ["1 Dec", "8", "15", "22", "31 Dec"]}
          format={rupees}
          height={220}
        />
        <StatRow aria-label="Key figures">
          <StatCard plain label="Orders" value="1,204" note="71 more than November" />
          <StatCard plain label="Average order" value="₹401" note="Up from ₹393" />
          <StatCard plain label="Returning customers" value="38%" note="Up from 36%" />
          <StatCard plain label="Refunds" value="1.8%" note="Up from 1.2%" />
        </StatRow>
        <Table label="Latest orders">
          <thead className="nv-sr-only">
            <tr>
              <th scope="col">Order</th>
              <th scope="col">When</th>
              <th scope="col">Status</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            {ORDERS.map((o) => (
              <tr key={o.item}>
                <td>
                  <span className="stage__thing">
                    <Cloth print={o.print} />
                    <span>
                      <strong>{o.item}</strong>
                      <small>{o.who}</small>
                    </span>
                  </span>
                </td>
                <td className="stage__soft">{o.when}</td>
                <td>
                  <Lozenge tone={o.tone}>{o.state}</Lozenge>
                </td>
                <td data-align="end">{o.amount}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </div>
  );
}

const DETAIL = ["3 items are running out", "Bagru is the cheapest", "40 pieces, for six weeks"];

/** The AI parts at work, not pictures of them: everything here can be used. */
export function AiBoard() {
  const [approval, setApproval] = useState<ApprovalState>("pending");
  const [change, setChange] = useState<ChangeState>("pending");
  const [voice, setVoice] = useState<VoiceState>("speaking");
  const run = useStepRunner(["Count stock", "Compare 3 suppliers", "Work out quantities", "Prepare the order"], { stepDuration: 3200 });
  return (
    <div className="board">
      <div className="board__col">
        <ApprovalCard
          title="Order 40 bedsheets from Bagru?"
          facts={[{ label: "Total", value: "₹92,000" }, { label: "Arrives", value: "12 January" }, { label: "Paid from", value: "Studio account" }]}
          risk="irreversible"
          approveLabel="Place order"
          state={approval}
          onApprove={() => setApproval("approved")}
          onReject={() => setApproval("rejected")}
          onEdit={() => toast("Opens the order, so you can change it")}
          approvedMessage="Sent to Bagru. It arrives on 12 January."
        />
        <Card>
          <strong className="board__name">Note to Bagru</strong>
          <ChangeReview
            before="Namaste Ramesh ji, please process the order below. Could the bedsheets come first, by 12 January?"
            after="Namaste Ramesh ji, your indigo sold out twice this month. Could the bedsheets come first, by 12 January?"
            reason="Warmer opening"
            by="Neev"
            state={change}
            onKeep={() => setChange("kept")}
            onUndo={() => setChange("undone")}
          />
        </Card>
      </div>
      <div className="board__col">
        <AgentProgress
          title="Restock check"
          steps={run.steps.map((s, i) => ({ ...s, detail: s.status === "done" ? DETAIL[i] : undefined }))}
          startedAt={run.startedAt}
          actions={run.done ? <Button size="sm" onClick={run.start}>Run again</Button> : undefined}
        />
        <ChatComposer onSend={(text) => toast("Sent to Neev", { description: text || "Your files" })} attachments placeholder="Ask about orders, stock or customers" disclaimer="" />
        <Card>
          <SourceList
            sources={[
              { id: "1", title: "December orders", meta: "1,204 rows, updated today" },
              { id: "2", title: "Bagru price list", meta: "Page 2", excerpt: "Prices go up by 8% from 5 January.", highlight: "5 January" },
            ]}
          />
        </Card>
      </div>
      <div className="board__col">
        <Card className="board__voice">
          <VoiceOrb state={voice} name="Neev" />
          <p>
            Forty bedsheets, <span>arriving on the twelfth.</span>
          </p>
          <SegmentedControl label="Voice state" size="sm" value={voice} onValueChange={(v) => setVoice(v as VoiceState)} options={[{ value: "listening", label: "Listen" }, { value: "thinking", label: "Think" }, { value: "speaking", label: "Speak" }]} />
        </Card>
        <Card>
          <strong className="board__name">Files</strong>
          <AttachmentTray
            label="Files Neev is reading"
            items={[
              { id: "a", name: "december-orders.csv", size: 48_000, type: "text/csv", status: "done" },
              { id: "b", name: "bagru-prices.pdf", size: 310_000, type: "application/pdf", status: "uploading", progress: 0.6 },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}

/** A component shown as a picture: nobody can tab into it, and screen readers skip it. */
export function Still({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div className="still" inert aria-hidden="true" style={style}>
      <div className="still__inner">{children}</div>
    </div>
  );
}
