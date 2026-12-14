// What the docs say about each component. The live demo is demos/<slug>.tsx; its source is shown
// as the example, so every example on the site runs.

export type Prop = { name: string; type: string; default?: string; description: string };
export type DocPage = {
  slug: string;
  title: string;
  group: "Basic" | "Dashboard";
  description: string;
  /** What to import from "neev". */
  imports: string[];
  props: { component: string; extends?: string; rows: Prop[] }[];
  notes?: string[];
  accessibility?: string[];
};

const className: Prop = { name: "className", type: "string", description: "Extra classes. Your CSS wins over Neev's, because Neev's styles sit in a cascade layer." };

export const pages: DocPage[] = [
  {
    slug: "button",
    title: "Button",
    group: "Basic",
    description: "Starts an action. One primary button per area; secondary for everything else.",
    imports: ["Button"],
    props: [
      {
        component: "Button",
        extends: "<button>, or <a> when href is set",
        rows: [
          { name: "variant", type: '"primary" | "secondary" | "ghost" | "danger" | "link"', default: '"secondary"', description: "Primary is a dark fill for the main action. Secondary turns purple on hover." },
          { name: "size", type: '"sm" | "md" | "lg" | "icon" | "icon-sm"', default: '"md"', description: "Heights come from --nv-control-h, which grows to 44px on touch screens." },
          { name: "icon / iconEnd", type: "IconName", description: "An icon before or after the label." },
          { name: "loading", type: "boolean", default: "false", description: "Shows a spinner, disables the button and sets aria-busy." },
          { name: "href", type: "string", description: "Renders a link that looks like a button. Use it when the action goes to another page." },
          className,
        ],
      },
    ],
    accessibility: ["Icon-only buttons need an aria-label.", "type defaults to \"button\", so a button inside a form never submits it by accident."],
  },
  {
    slug: "input",
    title: "Input",
    group: "Basic",
    description: "A single-line text field. Input, Textarea and Select share one look.",
    imports: ["Input", "Label"],
    props: [{ component: "Input", extends: "<input>", rows: [{ name: "icon", type: "IconName", description: "An icon inside the field, at the start, like search." }, { name: "aria-invalid", type: "boolean", description: "Turns the border red. Pair it with a message that says how to fix the value." }, className] }],
    accessibility: ["Every field needs a label: <Label htmlFor>, or Field from Form layout. Placeholder text is not a label."],
  },
  {
    slug: "textarea",
    title: "Textarea",
    group: "Basic",
    description: "A multi-line text field that grows with its content up to 16rem, then scrolls.",
    imports: ["Textarea", "Label"],
    props: [{ component: "Textarea", extends: "<textarea>", rows: [className] }],
  },
  {
    slug: "select",
    title: "Select",
    group: "Basic",
    description: "The browser's own select, styled. It is the most accessible choice and the best one on phones.",
    imports: ["Select", "Label"],
    props: [{ component: "Select", extends: "<select>", rows: [{ name: "size", type: '"sm" | "md"', default: '"md"', description: "sm is a pill, for toolbars and table footers." }, { name: "children", type: "<option> and <optgroup>", description: "Native options." }, className] }],
    notes: ["className goes on the wrapper; every other prop goes on the <select>."],
  },
  {
    slug: "checkbox",
    title: "Checkbox",
    group: "Basic",
    description: "Turns one option on or off. A real checkbox, so it works in forms and with every screen reader.",
    imports: ["Checkbox"],
    props: [{ component: "Checkbox", extends: "<input type=\"checkbox\">", rows: [{ name: "label", type: "ReactNode", description: "A label beside the box. Leave it out and use <Label htmlFor> when the label sits elsewhere." }, { name: "indeterminate", type: "boolean", default: "false", description: "A dash: some, not all, of a group is checked." }, className] }],
    accessibility: ["The box is 20px, but its hit area reaches 10px further on each side."],
  },
  {
    slug: "radio-group",
    title: "Radio group",
    group: "Basic",
    description: "Pick one of a few options that should all stay visible. For more than five, use Select.",
    imports: ["RadioGroup", "Radio"],
    props: [
      { component: "RadioGroup", extends: "<fieldset>", rows: [{ name: "label", type: "ReactNode", description: "Required. Names the group." }, { name: "hideLabel", type: "boolean", description: "Keep the label for screen readers only." }, { name: "value / defaultValue", type: "string", description: "The chosen option." }, { name: "onValueChange", type: "(value: string) => void", description: "Called on change." }, { name: "orientation", type: '"vertical" | "horizontal"', default: '"vertical"', description: "Stack or line up the options." }, { name: "name", type: "string", description: "Submits the value with a form." }, className] },
      { component: "Radio", extends: "<input type=\"radio\">", rows: [{ name: "value", type: "string", description: "Required." }, { name: "label", type: "ReactNode", description: "Required." }, { name: "description", type: "ReactNode", description: "A line of help, read after the label." }] },
    ],
    accessibility: ["Native radios: Tab enters the group, arrow keys move and choose."],
  },
  {
    slug: "switch",
    title: "Switch",
    group: "Basic",
    description: "Turns a setting on or off at once. Inside a form that is submitted, use a Checkbox.",
    imports: ["Switch"],
    props: [{ component: "Switch", extends: "<button>", rows: [{ name: "checked / defaultChecked", type: "boolean", description: "On or off." }, { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Called on change." }, { name: "label", type: "ReactNode", description: "A label beside the switch." }, { name: "name", type: "string", description: "Sends \"on\" with a form while on." }, { name: "size", type: '"sm" | "md"', default: '"md"', description: "Track size." }, className] }],
  },
  {
    slug: "badge",
    title: "Badge",
    group: "Basic",
    description: "A short status or category. The words say the state; colour only backs them up.",
    imports: ["Badge"],
    props: [{ component: "Badge", extends: "<span>", rows: [{ name: "tone", type: '"neutral" | "accent" | "success" | "warning" | "danger" | "outline" | "solid"', default: '"neutral"', description: "Colour." }, { name: "icon", type: "IconName", description: "A small icon before the text." }, className] }],
  },
  {
    slug: "card",
    title: "Card",
    group: "Basic",
    description: "A surface for one group of content. A 1px ring draws its edge, so it needs no border.",
    imports: ["Card", "CardHeader", "CardBody", "CardFooter"],
    props: [
      { component: "Card", extends: "<div>", rows: [{ name: "elevation", type: '"rest" | "raised" | "flat"', default: '"rest"', description: "Rest sits on the page, raised is selected or pressable, flat is a hairline for cards inside cards." }, { name: "interactive", type: "boolean", default: "false", description: "Lifts one step on hover. Only when the whole card is a link." }, className] },
      { component: "CardHeader", extends: "<div>", rows: [{ name: "title", type: "ReactNode", description: "Rendered as a heading." }, { name: "level", type: "2 | 3 | 4", default: "3", description: "Heading level, to fit your page outline." }, { name: "description", type: "ReactNode", description: "A line under the title." }, { name: "action", type: "ReactNode", description: "Top right: a badge, a menu or a small button." }] },
    ],
  },
  {
    slug: "dialog",
    title: "Dialog",
    group: "Basic",
    description: "A modal window for a short task or a decision. Built on the browser's <dialog>.",
    imports: ["Dialog", "DialogTrigger", "DialogContent", "DialogFooter", "DialogClose"],
    props: [
      { component: "Dialog", rows: [{ name: "open / defaultOpen", type: "boolean", description: "Control it, or let it manage itself." }, { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." }] },
      { component: "DialogContent", extends: "<dialog>", rows: [{ name: "title", type: "ReactNode", description: "Required. The dialog's heading and accessible name." }, { name: "description", type: "ReactNode", description: "Read when the dialog opens." }, { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Width." }, { name: "showClose", type: "boolean", default: "true", description: "The close button in the corner." }, className] },
      { component: "DialogTrigger / DialogClose", extends: "Button", rows: [{ name: "…", type: "ButtonProps", description: "Every Button prop. They open or close the dialog." }] },
    ],
    accessibility: ["Focus moves inside and stays there. Escape, the close button and a click on the backdrop close it, and focus returns to the trigger. The page behind is hidden from screen readers."],
  },
  {
    slug: "dropdown-menu",
    title: "Dropdown menu",
    group: "Basic",
    description: "A list of actions behind a button, such as the actions for one table row.",
    imports: ["DropdownMenu", "DropdownMenuTrigger", "DropdownMenuContent", "DropdownMenuItem", "DropdownMenuCheckboxItem", "DropdownMenuLabel", "DropdownMenuSeparator"],
    props: [
      { component: "DropdownMenuContent", extends: "<div>", rows: [{ name: "align", type: '"start" | "center" | "end"', default: '"start"', description: "Which edge of the button the menu lines up with." }, { name: "side", type: '"top" | "bottom"', default: '"bottom"', description: "Preferred side. It flips when there is no room." }, className] },
      { component: "DropdownMenuItem", extends: "<div>", rows: [{ name: "onSelect", type: "() => void", description: "Runs the action; the menu then closes." }, { name: "icon", type: "IconName", description: "An icon before the text." }, { name: "shortcut", type: "string", description: "A hint on the right. Visual only." }, { name: "tone", type: '"default" | "danger"', default: '"default"', description: "Danger is red, for delete and refund." }, { name: "disabled", type: "boolean", description: "Skipped by the keyboard." }] },
      { component: "DropdownMenuCheckboxItem", rows: [{ name: "checked", type: "boolean", description: "Required." }, { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Required. The menu stays open." }] },
    ],
    notes: ["DropdownMenuTrigger takes every Button prop. The menu opens in the browser's top layer, so a scrolling table or a card edge never clips it."],
    accessibility: ["Enter, Space or Arrow Down opens it on the first item; Arrow Up on the last. Arrows, Home and End move; typing a letter jumps to an item. Escape closes and returns focus to the button."],
  },
  {
    slug: "tabs",
    title: "Tabs",
    group: "Basic",
    description: "Switch between views of the same thing. The selection slides to the chosen tab.",
    imports: ["Tabs", "TabsList", "TabsTrigger", "TabsPanel"],
    props: [
      { component: "Tabs", extends: "<div>", rows: [{ name: "defaultValue", type: "string", description: "Required. The tab open at first." }, { name: "value / onValueChange", type: "string / (value: string) => void", description: "Control it yourself." }, { name: "variant", type: '"pill" | "line"', default: '"pill"', description: "A segmented control, or an underline." }, className] },
      { component: "TabsTrigger", extends: "<button>", rows: [{ name: "value", type: "string", description: "Required." }, { name: "icon", type: "IconName", description: "An icon before the text." }] },
      { component: "TabsPanel", extends: "<div>", rows: [{ name: "value", type: "string", description: "Required. Only the open panel renders." }] },
    ],
    accessibility: ["Arrow keys move and open tabs, Home and End jump to the ends. Give TabsList an aria-label when no heading names it."],
  },
  {
    slug: "tooltip",
    title: "Tooltip",
    group: "Basic",
    description: "A short hint on hover and keyboard focus, mostly to name icon buttons.",
    imports: ["Tooltip"],
    props: [{ component: "Tooltip", rows: [{ name: "content", type: "ReactNode", description: "Required. The hint." }, { name: "children", type: "ReactElement", description: "One focusable element." }, { name: "side", type: '"top" | "bottom"', default: '"top"', description: "Preferred side." }, { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "Alignment." }, { name: "delay", type: "number", default: "300", description: "Milliseconds before it opens on hover. Focus opens it at once." }, className] }],
    accessibility: ["The hint describes its element (aria-describedby). Escape hides it. Touch screens cannot hover: never put the only copy of something important in a tooltip."],
  },
  {
    slug: "toast",
    title: "Toast",
    group: "Basic",
    description: "A brief message about something that just happened, in the corner of the screen.",
    imports: ["Toaster", "toast"],
    props: [
      { component: "toast(title, options)", rows: [{ name: "description", type: "ReactNode", description: "A second line." }, { name: "action", type: "{ label, onClick }", description: "One button, like Undo." }, { name: "duration", type: "number", default: "5000", description: "Milliseconds. Errors stay 10 seconds. Infinity keeps it until closed." }] },
      { component: "Toaster", rows: [{ name: "position", type: '"bottom-right" | "bottom-center" | "top-right" | "top-center"', default: '"bottom-right"', description: "Where toasts stack." }, className] },
    ],
    notes: ["Put one <Toaster /> in your layout, then call toast(\"Saved\"), toast.success, toast.error, toast.warning or toast.info anywhere.", "Name the toast after the action: a Publish button produces “Published”."],
    accessibility: ["Toasts are read politely through a live region. Timers pause while the pointer or focus is on a toast. Show errors that block a task next to the field, not only in a toast."],
  },
  {
    slug: "sidebar-layout",
    title: "Sidebar layout",
    group: "Dashboard",
    description: "The app shell. A sidebar that folds into a rail of icons on desktop and becomes a drawer below 1024px.",
    imports: ["SidebarLayout", "Sidebar", "SidebarHeader", "SidebarNav", "SidebarGroupLabel", "SidebarItem", "SidebarFooter", "SidebarTrigger", "SidebarInset"],
    props: [
      { component: "SidebarLayout", extends: "<div>", rows: [{ name: "defaultCollapsed", type: "boolean", default: "false", description: "Start as a rail on desktop." }, className] },
      { component: "Sidebar", rows: [{ name: "label", type: "string", default: '"Main"', description: "Names the sidebar and the phone drawer." }, className] },
      { component: "SidebarItem", extends: "<a>", rows: [{ name: "icon", type: "IconName", description: "Always visible; the only thing on the rail." }, { name: "active", type: "boolean", description: "Marks the current page." }, { name: "end", type: "ReactNode", description: "A count on the right." }, { name: "as", type: "ElementType", default: '"a"', description: "Your router's link, for example Next.js Link." }] },
    ],
    notes: ["useSidebar() gives you the drawer and rail state if you build your own trigger."],
    accessibility: ["On the rail, link names stay readable to screen readers and show as a tooltip. The phone drawer is a modal <dialog>: focus stays inside, Escape closes it, choosing a link closes it."],
  },
  {
    slug: "top-bar",
    title: "Top bar",
    group: "Dashboard",
    description: "The sticky bar at the top of the main area, with the page title and actions.",
    imports: ["TopBar", "TopBarTitle", "TopBarActions"],
    props: [{ component: "TopBarTitle", extends: "<div>", rows: [{ name: "children", type: "ReactNode", description: "The page's h1." }, { name: "description", type: "ReactNode", description: "A line under it. Hidden on phones." }] }],
    notes: ["It blurs content that scrolls under it, and turns solid for people who ask for less transparency."],
  },
  {
    slug: "stat-card",
    title: "Stat card",
    group: "Dashboard",
    description: "One number that matters, how it changed, and whether that change is good.",
    imports: ["StatCard"],
    props: [
      {
        component: "StatCard",
        extends: "<div>",
        rows: [
          { name: "label", type: "string", description: "Required. What the number is." },
          { name: "value", type: "ReactNode", description: "Required. Already formatted." },
          { name: "change", type: "number", description: "Percentage change. 4.2 means +4.2%." },
          { name: "changeLabel", type: "string", default: '"vs last period"', description: "What it compares with." },
          { name: "goodWhen", type: '"up" | "down"', default: '"up"', description: "Set down for refunds, costs or wait times, so a rise shows red." },
          { name: "trend", type: "number[]", description: "A small line, oldest first." },
          { name: "icon", type: "IconName", description: "An icon in the corner." },
          { name: "loading", type: "boolean", default: "false", description: "Shows skeletons and sets aria-busy." },
        ],
      },
    ],
    accessibility: ["The direction is said in words (“Up”, “Down”), not only shown by colour and arrow."],
  },
  {
    slug: "data-table",
    title: "Data table",
    group: "Dashboard",
    description: "A table people can search, sort and page through. No table library needed.",
    imports: ["DataTable", "type Column"],
    props: [
      {
        component: "DataTable<T>",
        rows: [
          { name: "columns", type: "Column<T>[]", description: "Required. See below." },
          { name: "data", type: "T[]", description: "Required." },
          { name: "rowKey", type: "(row: T) => string", description: "Required. A stable id per row." },
          { name: "label", type: "string", description: "Required. Names the table and its search box." },
          { name: "searchable", type: "boolean", default: "true", description: "Shows the search box." },
          { name: "pageSize / pageSizes", type: "number / number[]", default: "10 / [10, 20, 50]", description: "Rows per page." },
          { name: "initialSort", type: "{ key, direction }", description: 'For example { key: "date", direction: "desc" }.' },
          { name: "empty", type: "ReactNode", description: "Shown when there is no data at all." },
          { name: "toolbar", type: "ReactNode", description: "Extra controls beside the search box." },
          className,
        ],
      },
      {
        component: "Column<T>",
        rows: [
          { name: "key", type: "string", description: "Required. A field of the row, or any unique id." },
          { name: "header", type: "ReactNode", description: "Required." },
          { name: "cell", type: "(row: T) => ReactNode", description: "What to show. Defaults to row[key]." },
          { name: "sortable", type: "boolean", description: "Lets people sort by it." },
          { name: "sortValue", type: "(row: T) => string | number | Date", description: "What to sort by, when not row[key]." },
          { name: "searchValue", type: "(row: T) => string", description: "What search matches, when not row[key]. Return \"\" to skip a column." },
          { name: "align", type: '"start" | "end"', description: "End for numbers and money." },
        ],
      },
    ],
    accessibility: ["Sortable headers are buttons and set aria-sort. The table scrolls sideways inside a labelled region that keyboards can reach. The row count is announced as it changes."],
  },
  {
    slug: "charts",
    title: "Charts",
    group: "Dashboard",
    description: "Line, area and bar charts drawn in SVG, coloured by the chart tokens.",
    imports: ["LineChart", "BarChart"],
    props: [
      {
        component: "LineChart / BarChart",
        rows: [
          { name: "data", type: "object[]", description: "Required. One object per point or bar." },
          { name: "x", type: "string", description: "Required. The field that labels each point, for example \"month\"." },
          { name: "series", type: "{ key, label, color?, dashed? }[]", description: "Required. Colours default to --nv-chart-1 to 5." },
          { name: "title", type: "string", description: "Required. Names the chart." },
          { name: "description", type: "string", description: "The takeaway in one sentence." },
          { name: "hideCaption", type: "boolean", default: "false", description: "Hide the caption visually when a card already shows it." },
          { name: "format / formatAxis", type: "(value: number) => string", description: "Formats values; formatAxis for shorter axis labels." },
          { name: "height", type: "number", default: "260", description: "Pixels. Width follows the container." },
          { name: "area", type: "boolean", description: "LineChart only. Fills under the first series." },
          { name: "layout", type: '"vertical" | "horizontal"', default: '"vertical"', description: "BarChart only. Horizontal suits long names." },
        ],
      },
    ],
    accessibility: [
      "Each chart is a figure named by its title and described by its takeaway. Write the description as the point of the chart.",
      "A hidden data table carries every value for screen readers.",
      "The plot takes keyboard focus: arrow keys move from point to point, and each value is read out.",
      "Chart colours have at least 3:1 contrast against cards in both themes.",
    ],
  },
  {
    slug: "empty-state",
    title: "Empty state",
    group: "Dashboard",
    description: "What to show when there is nothing yet, or a search finds nothing. Lead with what people can do.",
    imports: ["EmptyState"],
    props: [{ component: "EmptyState", extends: "<div>", rows: [{ name: "title", type: "ReactNode", description: "Required." }, { name: "description", type: "ReactNode", description: "Why it is empty and what to do next." }, { name: "icon", type: "IconName", description: "In a soft purple tile." }, { name: "action", type: "ReactNode", description: "Usually one button." }, { name: "headingLevel", type: "2 | 3 | 4", default: "3", description: "Heading level." }] }],
  },
  {
    slug: "skeleton",
    title: "Skeleton",
    group: "Dashboard",
    description: "Grey shapes that stand in for content while it loads.",
    imports: ["Skeleton"],
    props: [{ component: "Skeleton", extends: "<div>", rows: [className] }],
    accessibility: ["Hidden from screen readers. Put aria-busy on the region that is loading. The pulse stops for people who ask for less motion."],
  },
  {
    slug: "form-layout",
    title: "Form layout",
    group: "Dashboard",
    description: "Form sections with the title on the left, fields in two columns, and a row of actions.",
    imports: ["FormLayout", "FormSection", "Field", "FormActions"],
    props: [
      { component: "FormSection", extends: "<fieldset>", rows: [{ name: "title", type: "ReactNode", description: "Required. Names the group." }, { name: "description", type: "ReactNode", description: "Read with the group." }] },
      { component: "Field", rows: [{ name: "label", type: "ReactNode", description: "Required." }, { name: "description", type: "ReactNode", description: "Help that stays visible." }, { name: "error", type: "ReactNode", description: "Marks the control invalid; read with it. Say how to fix it." }, { name: "wide", type: "boolean", description: "Spans both columns." }, { name: "children", type: "ReactElement", description: "One control. It gets id, aria-describedby and aria-invalid." }] },
    ],
    notes: ["FormLayout is a <form> with noValidate, so you show your own messages. FormActions puts the primary button on the right."],
  },
  {
    slug: "table",
    title: "Table",
    group: "Dashboard",
    description: "A plain table for small, fixed data such as invoice lines. For search, sort and pages, use Data table.",
    imports: ["Table"],
    props: [{ component: "Table", extends: "<table>", rows: [{ name: "label", type: "string", description: "Makes the scroll area a labelled region that keyboards can reach." }, className] }],
  },
  {
    slug: "theme",
    title: "Theme toggle",
    group: "Dashboard",
    description: "Light, dark or follow the device, remembered per browser.",
    imports: ["ThemeProvider", "ThemeScript", "ThemeToggle", "useTheme"],
    props: [
      { component: "ThemeProvider", rows: [{ name: "defaultTheme", type: '"light" | "dark" | "system"', default: '"system"', description: "Before anyone chooses." }] },
      { component: "ThemeToggle", extends: "<div>", rows: [{ name: "showLabels", type: "boolean", default: "false", description: "Words next to the icons." }] },
      { component: "useTheme()", rows: [{ name: "returns", type: "{ theme, resolved, setTheme }", description: "resolved is light or dark after following the device." }] },
    ],
    notes: ["Put <ThemeScript /> in <head> so the saved theme applies before the first paint. Without any of this, Neev follows the device; add class=\"dark\" or class=\"light\" to any element to force a theme inside it."],
  },
];

export const pageBySlug = (slug: string) => pages.find((p) => p.slug === slug);
