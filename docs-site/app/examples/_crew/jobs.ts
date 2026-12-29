// The team, and the two jobs this example knows. A job is a script: who does what, who says what to whom, and when, in
// seconds. Everything on screen is worked out from it and the clock. To use your own agents, build the same Job from
// their events as they arrive.
import type { NeevCharacterKind } from "@amanthakur/neev";

export type AgentId = "neev" | "ira" | "mehul" | "kavi" | "tara";
export type Agent = { id: AgentId; name: string; role: string; kind: NeevCharacterKind; tone: string; color?: string };

export const TEAM: Record<AgentId, Agent> = {
  neev: { id: "neev", name: "Neev", role: "Lead agent", kind: "round", tone: "#8f73ee" },
  ira: { id: "ira", name: "Ira", role: "Research", kind: "pointed", tone: "#ee802f" },
  mehul: { id: "mehul", name: "Mehul", role: "Costs", kind: "round", tone: "#4a86d8", color: "#4a86d8" },
  kavi: { id: "kavi", name: "Kavi", role: "Words", kind: "cusped", tone: "#e54167" },
  tara: { id: "tara", name: "Tara", role: "Checks", kind: "stepped", tone: "#00837e" },
};
export const WORKERS: AgentId[] = ["ira", "mehul", "kavi", "tara"];

/** What Neev is told, or tells itself, about the one big choice. */
export type Answer = "yes" | "no";
type Text = string | Record<Answer, string>;

export type Task = { id: string; agent: AgentId; title: string; given: number; start: number; end: number; report: Text; waitsFor?: string };
export type Said = { at: number; from: AgentId; to: AgentId | "all"; text: Text; task?: string };
export type Decision = { at: number; title: Text; why: Text };
export type Choice = { at: number; until: number; question: string; detail: string; yes: string; no: string };
export type Job = {
  id: string;
  goal: string;
  brief: string;
  tasks: Task[];
  said: Said[];
  decisions: Decision[];
  choice: Choice;
  summary: Text;
  facts: { label: string; value: Text }[];
};

/** When the final report is ready, and how long the timeline is. */
export const DONE = 67;
export const LENGTH = 72;

type Words = {
  tasks: Record<"ira1" | "tara1" | "ira2" | "mehul" | "kavi" | "tara2", [title: string, report: Text]>;
  lines: Record<"start" | "iraAsks" | "taraSays" | "next" | "kaviAsks" | "mehulSays" | "iraTells" | "kaviSays" | "after" | "taraFinds" | "kaviFixes", Text>;
  decisions: [Text, Text][];
};

/** Both jobs run to the same beat, so a new one only needs its words. */
function job(base: Pick<Job, "id" | "goal" | "brief" | "summary" | "facts"> & { choice: Omit<Choice, "at" | "until"> }, w: Words): Job {
  const task = (id: keyof Words["tasks"], agent: AgentId, given: number, start: number, end: number, waitsFor?: string): Task => ({ id, agent, title: w.tasks[id][0], report: w.tasks[id][1], given, start, end, waitsFor });
  return {
    ...base,
    choice: { ...base.choice, at: 37, until: 44 },
    tasks: [
      task("ira1", "ira", 2, 5, 15),
      task("tara1", "tara", 2, 5, 14),
      task("mehul", "mehul", 19, 22, 34),
      task("ira2", "ira", 19, 21.5, 31),
      task("kavi", "kavi", 19, 24, 50),
      task("tara2", "tara", 19, 53, 62, "Kavi"),
    ],
    said: [
      { at: 0.6, from: "neev", to: "all", text: w.lines.start },
      { at: 7, from: "ira", to: "tara", text: w.lines.iraAsks, task: "ira1" },
      { at: 9.8, from: "tara", to: "ira", text: w.lines.taraSays, task: "ira1" },
      { at: 19.5, from: "neev", to: "all", text: w.lines.next },
      { at: 25.5, from: "kavi", to: "mehul", text: w.lines.kaviAsks, task: "kavi" },
      { at: 28.4, from: "mehul", to: "kavi", text: w.lines.mehulSays, task: "kavi" },
      { at: 38.5, from: "ira", to: "kavi", text: w.lines.iraTells, task: "kavi" },
      { at: 41.4, from: "kavi", to: "ira", text: w.lines.kaviSays, task: "kavi" },
      { at: 45.5, from: "neev", to: "kavi", text: w.lines.after, task: "kavi" },
      { at: 55, from: "tara", to: "kavi", text: w.lines.taraFinds, task: "tara2" },
      { at: 58, from: "kavi", to: "tara", text: w.lines.kaviFixes, task: "tara2" },
    ],
    decisions: [2, 17.5, 44, 65].map((at, i) => ({ at, title: w.decisions[i][0], why: w.decisions[i][1] })),
  };
}

export const JOBS: Job[] = [
  job(
    {
      id: "holi",
      goal: "Holi collection launch",
      brief: "Choose the colours, set the prices and write the email, ready for 8 March.",
      choice: {
        question: "Give 10% off in the first week?",
        detail: "Mehul says it costs about ₹18,000 and should clear the stock by 14 March.",
        yes: "Give 10% off",
        no: "Keep full price",
      },
      summary: { yes: "The Holi collection is ready to launch on 8 March, with three colours and 10% off in the first week.", no: "The Holi collection is ready to launch on 8 March, with three colours at full price." },
      facts: [
        { label: "Launch", value: "Monday 8 March" },
        { label: "Colours", value: "Indigo, marigold, rani pink" },
        { label: "Prices", value: "Runners ₹1,200, bedsheets ₹2,400" },
        { label: "First week", value: { yes: "10% off, about ₹18,000", no: "Full price" } },
        { label: "Look at next", value: "Matching cushion covers" },
      ],
    },
    {
      tasks: {
        ira1: ["Best sellers", "Indigo, marigold and rani pink made 71% of last spring’s sales."],
        tara1: ["Discount rules", "Any discount up to 15% is fine. Above that, the owner must agree."],
        mehul: ["Price for each colour", "Runners at ₹1,200 and bedsheets at ₹2,400. I suggest 10% off in the first week."],
        ira2: ["Customer wishes", "23 customers asked for cushion covers that match their bedsheets."],
        kavi: ["Launch email and shop text", "The email and the text for all three colours are written."],
        tara2: ["Final check", "Every fact and price is right. I had one number fixed."],
      },
      lines: {
        start: "We launch the Holi collection on 8 March. Ira, find what sold best last spring. Tara, read our discount rules.",
        iraAsks: "Do I count orders that came back?",
        taraSays: "No, leave returns out.",
        next: "Three colours. Mehul, set the prices. Kavi, write the email. Ira, see what customers asked for.",
        kaviAsks: "Can I write “from ₹1,200”?",
        mehulSays: "Yes, for table runners. Bedsheets start at ₹2,400.",
        iraTells: "People keep asking for matching cushion covers.",
        kaviSays: "Good, I will add “cushion covers soon”.",
        after: { yes: "We give 10% off, in the first week only. Please add it.", no: "No discount. Please keep the full price in the email." },
        taraFinds: "You wrote 75% of sales. Ira found 71%.",
        kaviFixes: "Fixed. Thank you, Tara.",
      },
      decisions: [
        ["Facts first", "Research and rules come first. Prices and words need both."],
        ["Three colours, not eight", "Three colours made most of last spring’s sales, and we have stock of all three."],
        [
          { yes: "10% off, first week", no: "Keep full price" },
          { yes: "It is inside Tara’s 15% rule, and it clears the stock before summer.", no: "These three colours sold well last spring without an offer." },
        ],
        ["Ready to launch", "Prices, words and facts are all checked."],
      ],
    },
  ),
  job(
    {
      id: "late",
      goal: "Fewer late deliveries",
      brief: "Find why orders came late in November, fix it, and tell customers.",
      choice: {
        question: "Pay for a second courier?",
        detail: "Mehul says it adds ₹22 an order, about ₹6,600 a month. Test orders took four days.",
        yes: "Add the courier",
        no: "Keep one courier",
      },
      summary: { yes: "Orders to the north-east go with a second courier from 1 February. The message to customers is ready.", no: "We keep one courier and hold it to five days. The message to customers is ready." },
      facts: [
        { label: "Problem", value: "One order in nine was late" },
        { label: "Where", value: "62% were in the north-east" },
        { label: "Change", value: { yes: "Second courier, 1 February", no: "Five-day promise from our courier" } },
        { label: "Cost", value: { yes: "₹6,600 a month", no: "Nothing more" } },
        { label: "Late orders", value: "Free returns, ₹4,000 a month" },
      ],
    },
    {
      tasks: {
        ira1: ["Late orders", "62% of the late orders went to the north-east, all with one courier."],
        tara1: ["Courier rules", "An order is late after five days. We can add another courier at any time."],
        mehul: ["Second courier cost", "₹22 more for each order, about ₹6,600 a month."],
        ira2: ["Courier test", "40 test orders took four days on average. Our courier took eight."],
        kavi: ["Message to customers", "The message is written in English and Hindi."],
        tara2: ["Final check", "Every fact and promise is right. I had one number fixed."],
      },
      lines: {
        start: "Too many orders came late in November. Ira, find where. Tara, read the courier’s contract.",
        iraAsks: "Is an order late on day five, or day six?",
        taraSays: "Day six. The contract says five days.",
        next: "We fix the north-east first. Mehul, price a second courier. Ira, test it. Kavi, write to customers.",
        kaviAsks: "Can I offer free returns on late orders?",
        mehulSays: "Yes. That costs about ₹4,000 a month.",
        iraTells: "Some people waited nine days. Say sorry first.",
        kaviSays: "Yes. That is the first line now.",
        after: { yes: "We add the courier. Tell customers it starts on 1 February.", no: "We keep one courier. Please do not promise a new one." },
        taraFinds: "You wrote one order in eight. It was one in nine.",
        kaviFixes: "Fixed. Thank you, Tara.",
      },
      decisions: [
        ["Facts first", "We need to know where and why before we spend anything."],
        ["Fix the north-east first", "Most late orders go there, so one change helps the most people."],
        [
          { yes: "Add a second courier", no: "Keep one courier" },
          { yes: "₹22 an order costs less than a refund for a late one.", no: "We hold our courier to five days first, and look again in a month." },
        ],
        ["Send the message", "The plan is agreed and every number is checked."],
      ],
    },
  ),
];

export const read = (text: Text, answer: Answer) => (typeof text === "string" ? text : text[answer]);
