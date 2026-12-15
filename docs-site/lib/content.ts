// What the docs say about each component. The live demo is demos/<slug>.tsx; its source is shown
// as the example, so every example on the site runs.

export const GROUPS = [
  "Primitives",
  "Forms and inputs",
  "Images and icons",
  "Labels",
  "Layout and structure",
  "Loading",
  "Messages",
  "Navigation",
  "Overlays",
  "Status",
  "Text and data",
  "AI",
] as const;
export type Group = (typeof GROUPS)[number];

export type Prop = { name: string; type: string; default?: string; description: string };
export type DocPage = {
  slug: string;
  title: string;
  group: Group;
  description: string;
  /** What to import from "neev". */
  imports: string[];
  props: { component: string; extends?: string; rows: Prop[] }[];
  notes?: string[];
  accessibility?: string[];
};

const className: Prop = { name: "className", type: "string", description: "Extra classes. Your CSS wins over Neev's, because Neev's styles sit in a cascade layer." };

export const pages: DocPage[] = [
  // ---------- Primitives ----------
  {
    slug: "box",
    title: "Box",
    group: "Primitives",
    description: "The base of every layout: an element that takes Neev's spacing, surfaces, radius and shadows as props, so you never write one-off CSS for padding or backgrounds.",
    imports: ["Box"],
    props: [
      {
        component: "Box",
        extends: "<div>",
        rows: [
          { name: "as", type: "ElementType", default: '"div"', description: "The element to render: section, article, li…" },
          { name: "padding / paddingInline / paddingBlock", type: "Space", description: "Steps on the spacing scale, from 0 and 3xs (2px) to 7xl (80px)." },
          { name: "background", type: '"default" | "sunken" | "raised" | "overlay" | "neutral" | "accent" | "success" | "warning" | "danger" | "info" | "inverse"', description: "A surface or a tone. Raised and overlay bring their own shadow." },
          { name: "shadow", type: '"none" | "raised" | "overlay"', description: "Set or remove the shadow yourself." },
          { name: "radius", type: '"0" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "pill" | "tile"', description: "Corner radius from the scale." },
          { name: "border", type: "boolean", default: "false", description: "A hairline in the line colour." },
          className,
        ],
      },
    ],
  },
  {
    slug: "stack",
    title: "Stack",
    group: "Primitives",
    description: "Puts children in a column with even space between them. The most used layout in Neev.",
    imports: ["Stack"],
    props: [
      {
        component: "Stack",
        extends: "<div>",
        rows: [
          { name: "gap", type: "Space", description: "Space between children." },
          { name: "align", type: '"start" | "center" | "end" | "stretch" | "baseline"', default: '"stretch"', description: "Across the column." },
          { name: "justify", type: '"start" | "center" | "end" | "between" | "around" | "evenly"', description: "Down the column, when it is taller than its children." },
          { name: "grow", type: "boolean", description: "Fills the space left in its parent." },
          { name: "as", type: "ElementType", default: '"div"', description: "Use ul or ol for lists." },
        ],
      },
    ],
  },
  {
    slug: "inline",
    title: "Inline",
    group: "Primitives",
    description: "Puts children in a row, optionally wrapping, with even space and an optional separator between them.",
    imports: ["Inline"],
    props: [
      {
        component: "Inline",
        extends: "<div>",
        rows: [
          { name: "gap / rowGap", type: "Space", description: "Space between items, and between rows when it wraps." },
          { name: "align", type: '"start" | "center" | "end" | "stretch" | "baseline"', default: '"center"', description: "Vertical alignment." },
          { name: "justify", type: '"start" | "center" | "end" | "between" | "around" | "evenly"', description: "Use between to push items to both ends." },
          { name: "wrap", type: "boolean", default: "false", description: "Lets items move to a new line." },
          { name: "separator", type: "ReactNode", description: "Placed between items, like a dot. Hidden from screen readers." },
        ],
      },
    ],
  },
  {
    slug: "flex",
    title: "Flex",
    group: "Primitives",
    description: "Full flexbox control for layouts Stack and Inline don't cover. Its direction can change at each breakpoint.",
    imports: ["Flex"],
    props: [
      {
        component: "Flex",
        extends: "<div>",
        rows: [
          { name: "direction", type: 'Responsive<"row" | "column" | "row-reverse" | "column-reverse">', default: '"row"', description: "A value, or one per breakpoint: { base: \"column\", md: \"row\" }." },
          { name: "gap / rowGap / columnGap", type: "Space", description: "Spacing." },
          { name: "align / justify / wrap", type: "…", description: "As in Inline." },
        ],
      },
    ],
  },
  {
    slug: "grid",
    title: "Grid",
    group: "Primitives",
    description: "A CSS grid on Neev's spacing, with columns that change per screen size without writing media queries.",
    imports: ["Grid", "GridItem"],
    props: [
      {
        component: "Grid",
        extends: "<div>",
        rows: [
          { name: "columns", type: "Responsive<number | string>", default: "12", description: "Equal columns, or a track list like \"16rem 1fr\". { base: 1, md: 3 } changes at each breakpoint." },
          { name: "gap / rowGap / columnGap", type: "Space", description: "Spacing." },
          { name: "align", type: '"start" | "center" | "end" | "stretch"', description: "Vertical alignment of cells." },
        ],
      },
      { component: "GridItem", extends: "<div>", rows: [{ name: "span", type: 'Responsive<number | "full">', description: "Columns to span, per breakpoint." }, { name: "start", type: "number", description: "The column it starts at." }] },
    ],
  },
  {
    slug: "bleed",
    title: "Bleed",
    group: "Primitives",
    description: "Lets content reach past its container's padding, like an image that runs to the edges of a padded card.",
    imports: ["Bleed"],
    props: [{ component: "Bleed", extends: "<div>", rows: [{ name: "inline / block / all", type: "NegativeSpace", description: "How far to pull past each side: 3xs to 3xl. Match the container's padding." }] }],
  },
  {
    slug: "text",
    title: "Text",
    group: "Primitives",
    description: "Body text on Neev's type scale, with tones for meaning and a clamp for long content.",
    imports: ["Text"],
    props: [
      {
        component: "Text",
        extends: "<span>",
        rows: [
          { name: "as", type: "ElementType", default: '"span"', description: "Use p for paragraphs." },
          { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "12, 14 or 16px." },
          { name: "weight", type: '"regular" | "medium" | "semibold" | "bold"', description: "Font weight." },
          { name: "tone", type: '"default" | "muted" | "accent" | "success" | "warning" | "danger" | "info" | "inverse" | "disabled"', description: "Text colour by meaning." },
          { name: "maxLines", type: "number", description: "Cuts after this many lines with an ellipsis." },
          { name: "mono / tabular", type: "boolean", description: "Geist Mono, or figures of equal width." },
          { name: "align", type: '"start" | "center" | "end"', description: "Text alignment." },
        ],
      },
    ],
  },
  {
    slug: "heading",
    title: "Heading",
    group: "Primitives",
    description: "Seven heading sizes. The size sets the look and, unless you say otherwise, the level.",
    imports: ["Heading"],
    props: [
      {
        component: "Heading",
        rows: [
          { name: "size", type: '"2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl"', description: "2xl and xl render h1, lg h2, md h3, sm h4, xs h5, 2xs h6." },
          { name: "as", type: '"h1" … "h6" | ElementType', description: "Sets the level when the outline needs a different one from the size." },
          { name: "tone / maxLines", type: "Tone / number", description: "As in Text." },
        ],
      },
    ],
    accessibility: ["Keep one h1 per page and don't skip levels. Choose the level for the outline, then the size for the look."],
  },
  {
    slug: "metric-text",
    title: "Metric text",
    group: "Primitives",
    description: "Big numbers for dashboards: Geist Mono, bold, with figures that line up in a column.",
    imports: ["MetricText"],
    props: [{ component: "MetricText", extends: "<span>", rows: [{ name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "16, 24 or 28px." }, { name: "tone", type: "Tone", description: "Colour by meaning." }] }],
    notes: ["Format numbers before passing them, with the reader's locale: ₹4,82,300 in India, $482,300 elsewhere."],
  },
  {
    slug: "pressable",
    title: "Pressable",
    group: "Primitives",
    description: "A button with no look of its own, for custom clickable things like rows, cards and tiles. It brings focus, hover and pressed states.",
    imports: ["Pressable"],
    props: [
      {
        component: "Pressable",
        extends: "<button>",
        rows: [
          { name: "background", type: '"transparent" | "default" | "raised" | "overlay"', default: '"transparent"', description: "The surface, with its matching hover and pressed colours." },
          { name: "padding", type: "Space", description: "Inner space." },
          { name: "radius", type: "Radius", default: '"sm"', description: "Corner radius." },
        ],
      },
    ],
    accessibility: ["It is a real button, so it works with Enter and Space. For something that goes to another page, use Link instead."],
  },
  {
    slug: "link",
    title: "Link",
    group: "Primitives",
    description: "A text link. Links go somewhere; buttons do something.",
    imports: ["Link"],
    props: [
      {
        component: "Link",
        extends: "<a>",
        rows: [
          { name: "appearance", type: '"default" | "subtle" | "inverse"', default: '"default"', description: "Subtle links only underline on hover; use them in dense tables, not in sentences." },
          { name: "external", type: "boolean", default: "false", description: "Opens a new tab, shows an arrow, and tells screen readers." },
        ],
      },
    ],
    accessibility: ["Links in a sentence are always underlined, so they don't rely on colour.", "Link text should make sense alone: “Read the care guide”, not “here”."],
  },
  {
    slug: "focus-ring",
    title: "Focus ring",
    group: "Primitives",
    description: "Gives any custom focusable element Neev's focus ring, shown only when people use the keyboard.",
    imports: ["FocusRing"],
    props: [{ component: "FocusRing", rows: [{ name: "children", type: "ReactElement", description: "One focusable element." }, { name: "inset", type: "boolean", default: "false", description: "Draws the ring inside, for things at the edge of a scroll area." }] }],
  },
  {
    slug: "visually-hidden",
    title: "Visually hidden",
    group: "Primitives",
    description: "Text only screen readers announce: a name for an icon, extra context for a link.",
    imports: ["VisuallyHidden"],
    props: [{ component: "VisuallyHidden", extends: "<span>", rows: [{ name: "as", type: "ElementType", default: '"span"', description: "Use h2 for a hidden heading that names a region." }] }],
  },
  {
    slug: "portal",
    title: "Portal",
    group: "Primitives",
    description: "Renders children at the end of the page body, above everything else, while they keep React context.",
    imports: ["Portal"],
    props: [{ component: "Portal", rows: [{ name: "children", type: "ReactNode", description: "What to render." }, { name: "container", type: "Element", description: "Somewhere other than <body>." }] }],
    notes: ["Nothing renders on the server; the content appears after the first render in the browser. Neev's menus and dialogs don't need a portal, because they use the browser's top layer."],
  },
  {
    slug: "responsive",
    title: "Responsive",
    group: "Primitives",
    description: "Show and Hide content by screen size in CSS, and read the breakpoint in JavaScript when you must.",
    imports: ["Show", "Hide", "useBreakpoint", "useMediaQuery", "breakpoints"],
    props: [
      { component: "Show / Hide", rows: [{ name: "above", type: '"sm" | "md" | "lg" | "xl"', description: "From this breakpoint and wider." }, { name: "below", type: '"sm" | "md" | "lg" | "xl"', description: "Narrower than this breakpoint." }, { name: "as", type: "ElementType", default: '"div"', description: "The wrapper element." }] },
      { component: "Hooks", rows: [{ name: "useBreakpoint()", type: '"base" | "sm" | "md" | "lg" | "xl"', description: "The current breakpoint." }, { name: "useMediaQuery(query)", type: "boolean", description: "Any media query." }, { name: "breakpoints", type: "{ sm: 640, md: 900, lg: 1200, xl: 1440 }", description: "The values." }] },
    ],
    notes: ["Prefer Show and Hide: they work in CSS, so nothing jumps on load. The hooks return false on the server and update after the first render."],
  },

  {
    slug: "button",
    title: "Button",
    group: "Forms and inputs",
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
    group: "Forms and inputs",
    description: "A single-line text field. Input, Textarea and Select share one look.",
    imports: ["Input", "Label"],
    props: [{ component: "Input", extends: "<input>", rows: [{ name: "icon", type: "IconName", description: "An icon inside the field, at the start, like search." }, { name: "aria-invalid", type: "boolean", description: "Turns the border red. Pair it with a message that says how to fix the value." }, className] }],
    accessibility: ["Every field needs a label: <Label htmlFor>, or Field from Form layout. Placeholder text is not a label."],
  },
  {
    slug: "textarea",
    title: "Textarea",
    group: "Forms and inputs",
    description: "A multi-line text field that grows with its content up to 16rem, then scrolls.",
    imports: ["Textarea", "Label"],
    props: [{ component: "Textarea", extends: "<textarea>", rows: [className] }],
  },
  {
    slug: "select",
    title: "Select",
    group: "Forms and inputs",
    description: "The browser's own select, styled. It is the most accessible choice and the best one on phones.",
    imports: ["Select", "Label"],
    props: [{ component: "Select", extends: "<select>", rows: [{ name: "size", type: '"sm" | "md"', default: '"md"', description: "sm is a pill, for toolbars and table footers." }, { name: "children", type: "<option> and <optgroup>", description: "Native options." }, className] }],
    notes: ["className goes on the wrapper; every other prop goes on the <select>."],
  },
  {
    slug: "checkbox",
    title: "Checkbox",
    group: "Forms and inputs",
    description: "Turns one option on or off. A real checkbox, so it works in forms and with every screen reader.",
    imports: ["Checkbox"],
    props: [{ component: "Checkbox", extends: "<input type=\"checkbox\">", rows: [{ name: "label", type: "ReactNode", description: "A label beside the box. Leave it out and use <Label htmlFor> when the label sits elsewhere." }, { name: "indeterminate", type: "boolean", default: "false", description: "A dash: some, not all, of a group is checked." }, className] }],
    accessibility: ["The box is 20px, but its hit area reaches 10px further on each side."],
  },
  {
    slug: "radio-group",
    title: "Radio group",
    group: "Forms and inputs",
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
    group: "Forms and inputs",
    description: "Turns a setting on or off at once. Inside a form that is submitted, use a Checkbox.",
    imports: ["Switch"],
    props: [{ component: "Switch", extends: "<button>", rows: [{ name: "checked / defaultChecked", type: "boolean", description: "On or off." }, { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Called on change." }, { name: "label", type: "ReactNode", description: "A label beside the switch." }, { name: "name", type: "string", description: "Sends \"on\" with a form while on." }, { name: "size", type: '"sm" | "md"', default: '"md"', description: "Track size." }, className] }],
  },
  {
    slug: "badge",
    title: "Badge",
    group: "Labels",
    description: "A short status or category. The words say the state; colour only backs them up.",
    imports: ["Badge"],
    props: [{ component: "Badge", extends: "<span>", rows: [{ name: "tone", type: '"neutral" | "accent" | "success" | "warning" | "danger" | "outline" | "solid"', default: '"neutral"', description: "Colour." }, { name: "icon", type: "IconName", description: "A small icon before the text." }, className] }],
  },
  {
    slug: "card",
    title: "Card",
    group: "Layout and structure",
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
    group: "Overlays",
    description: "A modal window for a short task or a decision. Built on the browser's <dialog>.",
    imports: ["Dialog", "DialogTrigger", "DialogContent", "DialogFooter", "DialogClose"],
    props: [
      { component: "Dialog", rows: [{ name: "open / defaultOpen", type: "boolean", description: "Control it, or let it manage itself." }, { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." }] },
      { component: "DialogContent", extends: "<dialog>", rows: [{ name: "title", type: "ReactNode", description: "Required. The dialog's heading and accessible name." }, { name: "description", type: "ReactNode", description: "Read when the dialog opens." }, { name: "size", type: '"sm" | "md" | "lg" | "xl" | "full"', default: '"md"', description: "Width: 26, 32, 42 or 60rem. Full fills the screen, for editors and long forms." }, { name: "appearance", type: '"default" | "warning" | "danger"', default: '"default"', description: "Adds an icon and colour to the title when confirming a risky action." }, { name: "showClose", type: "boolean", default: "true", description: "The close button in the corner." }, className] },
      { component: "DialogTrigger / DialogClose", extends: "Button", rows: [{ name: "…", type: "ButtonProps", description: "Every Button prop. They open or close the dialog." }] },
    ],
    accessibility: ["Focus moves inside and stays there. Escape, the close button and a click on the backdrop close it, and focus returns to the trigger. The page behind is hidden from screen readers."],
  },
  {
    slug: "dropdown-menu",
    title: "Dropdown menu",
    group: "Overlays",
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
    group: "Navigation",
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
    group: "Overlays",
    description: "A short hint on hover and keyboard focus, mostly to name icon buttons.",
    imports: ["Tooltip"],
    props: [{ component: "Tooltip", rows: [{ name: "content", type: "ReactNode", description: "Required. The hint." }, { name: "children", type: "ReactElement", description: "One focusable element." }, { name: "side", type: '"top" | "bottom"', default: '"top"', description: "Preferred side." }, { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "Alignment." }, { name: "delay", type: "number", default: "300", description: "Milliseconds before it opens on hover. Focus opens it at once." }, className] }],
    accessibility: ["The hint describes its element (aria-describedby). Escape hides it. Touch screens cannot hover: never put the only copy of something important in a tooltip."],
  },
  {
    slug: "toast",
    title: "Toast",
    group: "Messages",
    description: "A brief message about something that just happened, in the corner of the screen.",
    imports: ["Toaster", "toast"],
    props: [
      { component: "toast(title, options)", rows: [{ name: "description", type: "ReactNode", description: "A second line." }, { name: "action", type: "{ label, onClick }", description: "One button, like Undo." }, { name: "actions", type: "{ label, onClick }[]", description: "Up to two buttons, shown under the text: “View orders”, “Tell customers”." }, { name: "appearance", type: '"subtle" | "bold"', default: '"subtle"', description: "Bold fills it with its tone, for the few messages people must not miss." }, { name: "duration", type: "number", default: "5000", description: "Milliseconds. Errors stay 10 seconds. Infinity keeps it until closed." }] },
      { component: "Toaster", rows: [{ name: "position", type: '"bottom-right" | "bottom-center" | "top-right" | "top-center"', default: '"bottom-right"', description: "Where toasts stack." }, className] },
    ],
    notes: ["Put one <Toaster /> in your layout, then call toast(\"Saved\"), toast.success, toast.error, toast.warning or toast.info anywhere.", "Name the toast after the action: a Publish button produces “Published”."],
    accessibility: ["Toasts are read politely through a live region. Timers pause while the pointer or focus is on a toast. Show errors that block a task next to the field, not only in a toast."],
  },
  {
    slug: "sidebar-layout",
    title: "Sidebar layout",
    group: "Layout and structure",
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
    group: "Layout and structure",
    description: "The sticky bar at the top of the main area, with the page title and actions.",
    imports: ["TopBar", "TopBarTitle", "TopBarActions"],
    props: [{ component: "TopBarTitle", extends: "<div>", rows: [{ name: "children", type: "ReactNode", description: "The page's h1." }, { name: "description", type: "ReactNode", description: "A line under it. Hidden on phones." }] }],
    notes: ["It blurs content that scrolls under it, and turns solid for people who ask for less transparency."],
  },
  {
    slug: "stat-card",
    title: "Stat card",
    group: "Text and data",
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
    group: "Text and data",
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
          { name: "selectable", type: "boolean", default: "false", description: "A checkbox on each row, and one in the header for every row that matches the search." },
          { name: "selected / defaultSelected / onSelectionChange", type: "string[]", description: "The selected row keys." },
          { name: "bulkActions", type: "(keys, clear) => ReactNode", description: "Buttons shown while rows are selected, in place of the toolbar." },
          { name: "rowLabel", type: "(row) => string", description: "Names each row's checkbox: “Select order #1042”." },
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
    group: "Text and data",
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
    group: "Messages",
    description: "What to show when there is nothing yet, or a search finds nothing. Lead with what people can do.",
    imports: ["EmptyState"],
    props: [{ component: "EmptyState", extends: "<div>", rows: [{ name: "title", type: "ReactNode", description: "Required." }, { name: "description", type: "ReactNode", description: "Why it is empty and what to do next." }, { name: "icon", type: "IconName", description: "In a soft purple tile." }, { name: "action", type: "ReactNode", description: "Usually one button." }, { name: "headingLevel", type: "2 | 3 | 4", default: "3", description: "Heading level." }] }],
  },
  {
    slug: "skeleton",
    title: "Skeleton",
    group: "Loading",
    description: "Grey shapes that stand in for content while it loads.",
    imports: ["Skeleton"],
    props: [{ component: "Skeleton", extends: "<div>", rows: [className] }],
    accessibility: ["Hidden from screen readers. Put aria-busy on the region that is loading. The pulse stops for people who ask for less motion."],
  },
  {
    slug: "form-layout",
    title: "Form layout",
    group: "Forms and inputs",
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
    group: "Text and data",
    description: "A plain table for small, fixed data such as invoice lines. For search, sort and pages, use Data table.",
    imports: ["Table"],
    props: [{ component: "Table", extends: "<table>", rows: [{ name: "label", type: "string", description: "Makes the scroll area a labelled region that keyboards can reach." }, className] }],
  },
  {
    slug: "theme",
    title: "Theme toggle",
    group: "Forms and inputs",
    description: "Light, dark or follow the device, remembered per browser.",
    imports: ["ThemeProvider", "ThemeScript", "ThemeToggle", "useTheme"],
    props: [
      { component: "ThemeProvider", rows: [{ name: "defaultTheme", type: '"light" | "dark" | "system"', default: '"system"', description: "Before anyone chooses." }] },
      { component: "ThemeToggle", extends: "<div>", rows: [{ name: "showLabels", type: "boolean", default: "false", description: "Words next to the icons." }] },
      { component: "useTheme()", rows: [{ name: "returns", type: "{ theme, resolved, setTheme }", description: "resolved is light or dark after following the device." }] },
    ],
    notes: ["Put <ThemeScript /> in <head> so the saved theme applies before the first paint. Without any of this, Neev follows the device; add class=\"dark\" or class=\"light\" to any element to force a theme inside it."],
  },


  // ---------- Forms, phase 2 ----------
  {
    slug: "calendar",
    title: "Calendar",
    group: "Forms and inputs",
    description: "A month of dates to pick from. Use it on its own for scheduling screens, or inside a date picker.",
    imports: ["Calendar"],
    props: [
      {
        component: "Calendar",
        rows: [
          { name: "value / defaultValue / onChange", type: "ISODate", description: "The selected date as \"2026-12-15\". No time zone, so a date stays the same date everywhere." },
          { name: "defaultMonth", type: "string", description: "The month shown first, \"2026-12\". Defaults to the selected month, or this month." },
          { name: "min / max", type: "ISODate", description: "The earliest and latest dates people can pick." },
          { name: "isDisabled", type: "(date) => boolean", description: "Blocks dates like weekends or holidays. Blocked dates are struck through and can't be picked." },
          { name: "weekStartsOn", type: "0–6", default: "1", description: "0 is Sunday, 1 is Monday." },
          { name: "locale", type: "string", description: "Month and weekday names, like \"hi-IN\". Defaults to the browser's." },
          className,
        ],
      },
    ],
    accessibility: [
      "It follows the WAI-ARIA date grid pattern. Arrow keys move by day and week, Page Up and Page Down by month, Shift with them by year, Home and End to the ends of the week.",
      "Each day is named in full, like “Tuesday, 15 December 2026”. Today is marked with aria-current.",
      "Today is read in the browser only, so a page built on one day and opened on another never mismatches.",
    ],
  },
  {
    slug: "date-picker",
    title: "Date picker",
    group: "Forms and inputs",
    description: "A date field. People can type a date in their own format or pick one from a calendar. The value is always an ISO date.",
    imports: ["DatePicker"],
    props: [
      {
        component: "DatePicker",
        rows: [
          { name: "value / defaultValue / onChange", type: "ISODate | null", description: "The date, or null when empty." },
          { name: "name", type: "string", description: "Submits the ISO date with a form." },
          { name: "min / max / isDisabled", type: "…", description: "As in Calendar. Typed dates outside them are rejected with a message." },
          { name: "locale / weekStartsOn", type: "…", description: "As in Calendar. The display format follows the locale." },
          { name: "placeholder", type: "string", description: "Defaults to an example date in the locale's format." },
          { name: "invalid / required / disabled", type: "boolean", description: "Standard states." },
          className,
        ],
      },
    ],
    notes: [
      "People can type “15/12/2026” (in the locale's order), “2026-12-15”, or “15 Dec 2026”. Enter or leaving the field reads it.",
      "Arrow Down opens the calendar. Picking a date closes it and returns focus to the field.",
    ],
    accessibility: ["Label it with a Label pointing at its id. A date people can't read back shows an error that says the format to use."],
  },
  {
    slug: "time-picker",
    title: "Time picker",
    group: "Forms and inputs",
    description: "A time field with suggested times. People can also type any time, like “930pm”.",
    imports: ["TimePicker"],
    props: [
      {
        component: "TimePicker",
        rows: [
          { name: "value / defaultValue / onChange", type: "string | null", description: "\"HH:MM\" in 24 hours. The display follows the locale: 9:30 PM or 21:30." },
          { name: "interval", type: "number", default: "30", description: "Minutes between suggestions." },
          { name: "min / max", type: "string", description: "Earliest and latest times, \"HH:MM\"." },
          { name: "name / locale / placeholder / invalid / disabled", type: "…", description: "As in Date picker." },
        ],
      },
    ],
    accessibility: ["It is a combobox with a list of options. Arrow keys move through times, Enter picks, Escape closes the list."],
  },
  {
    slug: "date-time-picker",
    title: "Date time picker",
    group: "Forms and inputs",
    description: "A date and a time side by side, for one moment like a delivery slot or a meeting.",
    imports: ["DateTimePicker"],
    props: [
      {
        component: "DateTimePicker",
        rows: [
          { name: "label", type: "string", description: "Names the pair, like “Delivery”. The fields are read as “Delivery date” and “Delivery time”." },
          { name: "value / defaultValue / onChange", type: "string | null", description: "\"2026-12-15T14:30\", local time with no zone. Add the zone on your server if you need one." },
          { name: "min / max / interval / locale / name", type: "…", description: "Passed to the two fields." },
        ],
      },
    ],
    notes: ["The time field stays off until a date is chosen."],
  },
  {
    slug: "combobox",
    title: "Combobox",
    group: "Forms and inputs",
    description: "A select people can type into, to search long lists, pick several values, or load options from a server.",
    imports: ["Combobox", "type ComboboxOption"],
    props: [
      {
        component: "Combobox",
        rows: [
          { name: "options", type: "ComboboxOption[]", description: "{ value, label, description?, icon?, group?, disabled? }. Options with the same group are listed under that heading." },
          { name: "value / defaultValue / onChange", type: "string | null, or string[] with multiple", description: "The selected value or values." },
          { name: "multiple", type: "boolean", default: "false", description: "Picks show as tags in the field. Backspace removes the last one." },
          { name: "clearable", type: "boolean", default: "false", description: "A button that empties the field. Escape on a closed list also clears." },
          { name: "onSearch / loading", type: "(query) => void / boolean", description: "Load options from a server as people type. Neev stops filtering when onSearch is set." },
          { name: "noOptionsMessage", type: "(query) => ReactNode", description: "What to say when nothing matches." },
          { name: "name", type: "string", description: "Submits one hidden input per value." },
          { name: "placeholder / invalid / required / disabled", type: "…", description: "Standard." },
        ],
      },
    ],
    notes: ["For a short list with no search, the native Select is simpler and works best on phones. Use a Combobox from about 10 options, or when people need to pick several."],
    accessibility: [
      "It follows the WAI-ARIA combobox pattern with aria-activedescendant, so focus stays in the field while arrow keys move through options.",
      "The number of results is announced as people type.",
    ],
  },
  {
    slug: "range",
    title: "Range",
    group: "Forms and inputs",
    description: "A slider for a number where the feel matters more than the exact value: a discount, a budget, a volume.",
    imports: ["Range"],
    props: [
      {
        component: "Range",
        extends: "<input>",
        rows: [
          { name: "value / defaultValue / onChange", type: "number", description: "The value." },
          { name: "min / max / step", type: "number", default: "0 / 100 / 1", description: "The scale." },
          { name: "label", type: "ReactNode", description: "A visible label." },
          { name: "formatValue", type: "(value) => ReactNode", description: "Shows the value beside the label and reads it to screen readers: “15%”." },
          { name: "marks", type: "{ value, label }[]", description: "Small labels under the track." },
        ],
      },
    ],
    notes: ["When people need an exact number, give them a text field too, or instead."],
  },
  {
    slug: "inline-edit",
    title: "Inline edit",
    group: "Forms and inputs",
    description: "Text people change where it is, without opening a form: a title, a price, a note.",
    imports: ["InlineEdit"],
    props: [
      {
        component: "InlineEdit",
        rows: [
          { name: "label", type: "string", description: "Names the field: “Edit {label}”." },
          { name: "value / defaultValue", type: "string", description: "The saved text." },
          { name: "onConfirm", type: "(value) => void | string | Promise", description: "Save it. Return a message (or a promise of one) to keep the editor open and show the error." },
          { name: "validate", type: "(value) => string | undefined", description: "Checks before saving." },
          { name: "multiline", type: "boolean", default: "false", description: "A text area. Enter adds a line; Ctrl or ⌘ + Enter confirms." },
          { name: "confirmOnBlur", type: "boolean", default: "true", description: "Leaving the field saves." },
          { name: "readView", type: "(value) => ReactNode", description: "How the value looks when not editing." },
          { name: "placeholder / showLabel / hideActions / disabled", type: "…", description: "Display options." },
        ],
      },
    ],
    accessibility: ["The read view is a button named “{value}, edit {label}”. After saving or cancelling, focus returns to it."],
  },

  // ---------- Phase 3: images, labels, loading, status ----------
  {
    slug: "avatar",
    title: "Avatar",
    group: "Images and icons",
    description: "A picture of a person or thing, or their initials when there is no picture. It can show presence and a status.",
    imports: ["Avatar"],
    props: [
      {
        component: "Avatar",
        rows: [
          { name: "name", type: "string", description: "Used for alt text, initials and a colour that stays the same for the same name." },
          { name: "src", type: "string", description: "A photo. If it fails to load, initials show instead." },
          { name: "size", type: '"xs" | "sm" | "md" | "lg" | "xl" | "2xl"', default: '"md"', description: "16, 24, 32, 40, 64 or 96px." },
          { name: "appearance", type: '"circle" | "square"', default: '"circle"', description: "Circles are people; squares are things like teams and shops." },
          { name: "presence", type: '"online" | "busy" | "focus" | "offline"', description: "A dot at the bottom; also said to screen readers." },
          { name: "status", type: '"approved" | "declined" | "locked"', description: "A badge at the top for an outcome." },
          { name: "href / onClick", type: "string / () => void", description: "Makes it a link or a button." },
          { name: "decorative", type: "boolean", description: "Hides it from screen readers when the name is written next to it." },
        ],
      },
    ],
    accessibility: ["Presence and status are said with the name, like “Meera Joshi (online)”, never by colour alone."],
  },
  {
    slug: "avatar-group",
    title: "Avatar group",
    group: "Images and icons",
    description: "Several avatars together, overlapped or in a grid, with the rest folded into +N.",
    imports: ["AvatarGroup"],
    props: [
      {
        component: "AvatarGroup",
        rows: [
          { name: "people", type: "{ name, src?, href?, presence? }[]", description: "Who to show." },
          { name: "max", type: "number", default: "5", description: "How many before +N. The +N shows the other names in a tooltip." },
          { name: "appearance", type: '"stack" | "grid"', default: '"stack"', description: "Overlap to save space, or rows." },
          { name: "size / label", type: "AvatarSize / string", description: "The size, and a name for the group read with the count." },
        ],
      },
    ],
  },
  {
    slug: "image",
    title: "Image",
    group: "Images and icons",
    description: "A picture that loads lazily, keeps its shape while loading, fails quietly, and can swap for a dark-theme version.",
    imports: ["Image"],
    props: [
      {
        component: "Image",
        extends: "<img>",
        rows: [
          { name: "alt", type: "string", description: "Required. Say what matters in the picture; use \"\" only for decoration." },
          { name: "srcDark", type: "string", description: "Shown when the system is in dark mode." },
          { name: "aspectRatio", type: "string", description: "Like \"16 / 9\", so the page doesn't jump while it loads." },
          { name: "radius / fit", type: '"0" … "2xl" / "cover" | "contain"', default: '"md" / "cover"', description: "Corners and cropping." },
        ],
      },
    ],
  },
  {
    slug: "tile",
    title: "Tile",
    group: "Images and icons",
    description: "A rounded square for an icon, an emoji or a logo: app icons, categories, file types.",
    imports: ["Tile"],
    props: [
      {
        component: "Tile",
        rows: [
          { name: "children", type: "ReactNode", description: "An Icon, an emoji or an <img>." },
          { name: "size", type: '"xs" | "sm" | "md" | "lg" | "xl"', default: '"md"', description: "20 to 56px. The radius grows with it." },
          { name: "background", type: '"neutral" | "accent" | "info" | "success" | "warning" | "danger" | "inverse" | "none"', default: '"neutral"', description: "The colour." },
          { name: "label", type: "string", description: "Names it for screen readers. Leave out when the text beside it says the same." },
          { name: "border", type: "boolean", description: "A hairline, for tiles on a matching background." },
        ],
      },
    ],
  },
  {
    slug: "object-icon",
    title: "Object icon",
    group: "Images and icons",
    description: "A coloured mark for a kind of thing, so people can tell orders, invoices and products apart in mixed lists.",
    imports: ["ObjectIcon", "objectTypes"],
    props: [
      {
        component: "ObjectIcon",
        rows: [
          { name: "type", type: '"order" | "invoice" | "product" | "customer" | "task" | "issue" | "page" | "report" | "folder" | "message" | "image" | "link"', description: "The kind of thing. Each has its own icon and colour." },
          { name: "size / label", type: "TileProps[\"size\"] / string", default: '"sm"', description: "Size, and a name when no text says the type." },
        ],
      },
    ],
  },
  {
    slug: "lozenge",
    title: "Lozenge",
    group: "Labels",
    description: "A compact status like “In progress” or “Shipped”. One or two words.",
    imports: ["Lozenge"],
    props: [
      {
        component: "Lozenge",
        extends: "<span>",
        rows: [
          { name: "tone", type: '"neutral" | "accent" | "info" | "success" | "warning" | "danger"', default: '"neutral"', description: "Success: done. Info: in progress. Accent: new. Warning: needs a look. Danger: failed or removed." },
          { name: "bold", type: "boolean", default: "false", description: "Filled, for the one status that matters most on a screen." },
          { name: "maxWidth", type: "string", default: '"12rem"', description: "Longer text is cut with an ellipsis." },
        ],
      },
    ],
    notes: ["Lozenge, Badge and Tag look alike but do different jobs: a lozenge is a status, a badge is a count, a tag is a category people add or remove."],
  },
  {
    slug: "tag",
    title: "Tag",
    group: "Labels",
    description: "A label people add, remove or follow, like a product category. Put several in a TagGroup.",
    imports: ["Tag", "TagGroup"],
    props: [
      {
        component: "Tag",
        rows: [
          { name: "children", type: "ReactNode", description: "The text." },
          { name: "tone / icon", type: "LabelTone / IconName", description: "Colour and an icon at the start." },
          { name: "href", type: "string", description: "Links to everything with the tag." },
          { name: "onRemove", type: "() => void", description: "Shows a remove button named “Remove {text}”." },
        ],
      },
      { component: "TagGroup", rows: [{ name: "label", type: "string", description: "Names the list." }, { name: "align", type: '"start" | "end"', default: '"start"', description: "Which side the tags wrap from." }] },
    ],
  },
  {
    slug: "date-label",
    title: "Date label",
    group: "Labels",
    description: "A date as a compact label. Due dates turn amber on the day and red when overdue.",
    imports: ["DateLabel"],
    props: [
      {
        component: "DateLabel",
        rows: [
          { name: "value", type: "ISODate", description: "\"2026-12-18\"." },
          { name: "due", type: "boolean", description: "Colours it by today's date and says “overdue” to screen readers." },
          { name: "tone / locale / format", type: "…", description: "Set the colour yourself, and how the date is written." },
        ],
      },
    ],
  },
  {
    slug: "spinner",
    title: "Spinner",
    group: "Loading",
    description: "Shows that something is loading when you can't say how long it will take.",
    imports: ["Spinner"],
    props: [
      {
        component: "Spinner",
        rows: [
          { name: "size", type: '"xs" | "sm" | "md" | "lg" | "xl"', default: '"md"', description: "12 to 64px." },
          { name: "appearance", type: '"inherit" | "accent" | "inverse"', default: '"inherit"', description: "Takes the text colour, the accent, or white on dark fills." },
          { name: "label", type: "string", default: '"Loading"', description: "What is loading, said to screen readers." },
        ],
      },
    ],
    notes: ["Show nothing for the first second. For page content, a Skeleton shows the shape that is coming. For long tasks with a known end, use a ProgressBar."],
  },
  {
    slug: "progress-bar",
    title: "Progress bar",
    group: "Loading",
    description: "Shows how far a task has got: an upload, an import, a setup.",
    imports: ["ProgressBar"],
    props: [
      {
        component: "ProgressBar",
        rows: [
          { name: "value", type: "number", description: "From 0 to 1. Leave out while the amount is unknown, and the bar slides." },
          { name: "label", type: "string", description: "Required. Names the task." },
          { name: "showLabel", type: "boolean", description: "Shows the label and percentage above." },
          { name: "appearance", type: '"default" | "success" | "danger" | "inverse"', default: '"default"', description: "Colour." },
        ],
      },
    ],
  },
  {
    slug: "progress-dots",
    title: "Progress dots",
    group: "Status",
    description: "Small dots for where you are in a short sequence, like onboarding cards or a tour.",
    imports: ["ProgressDots"],
    props: [
      {
        component: "ProgressDots",
        rows: [
          { name: "count / selected", type: "number", description: "How many steps, and the current one from 0." },
          { name: "onSelect", type: "(index) => void", description: "Lets people jump to a step." },
          { name: "label", type: "string", default: '"Step"', description: "Read as “{label} 2 of 4”." },
          { name: "size", type: '"sm" | "md"', default: '"md"', description: "Dot size." },
        ],
      },
    ],
  },
  {
    slug: "progress-tracker",
    title: "Progress tracker",
    group: "Status",
    description: "The named steps of a process and where people are in it: checkout, setup, an order's journey.",
    imports: ["ProgressTracker", "type TrackerStep"],
    props: [
      {
        component: "ProgressTracker",
        rows: [
          { name: "steps", type: "TrackerStep[]", description: "{ id, label, status: \"done\" | \"current\" | \"todo\" | \"disabled\", href?, onClick? }. Done steps with a link or click let people go back." },
          { name: "label", type: "string", default: '"Progress"', description: "Names the navigation." },
        ],
      },
    ],
    notes: ["On phones, only the current step's label shows; the others stay available to screen readers."],
  },
  {
    slug: "comment",
    title: "Comment",
    group: "Text and data",
    description: "One comment in a discussion, with author, time, actions, sending and error states, and replies.",
    imports: ["Comment"],
    props: [
      {
        component: "Comment",
        rows: [
          { name: "author", type: "{ name, src?, href? }", description: "Who wrote it." },
          { name: "role / time / edited", type: "ReactNode / ReactNode / boolean", description: "Details next to the name. Use a <time> with dateTime for the time." },
          { name: "restrictedTo", type: "string", description: "Says who can see it, with a lock." },
          { name: "actions", type: "{ label, onClick, pressed? }[]", description: "Like, Reply, Edit." },
          { name: "saving / error", type: "boolean / { message, actions }", description: "While it sends, and if it fails." },
          { name: "replies", type: "ReactNode", description: "More Comment elements, indented." },
          { name: "highlighted", type: "boolean", description: "Marks it when someone follows a link to it." },
        ],
      },
    ],
  },

  // ---------- Phase 4: messages and overlays ----------
  {
    slug: "banner",
    title: "Banner",
    group: "Messages",
    description: "A full-width message at the top of the page for something that affects everything: an outage, a billing problem, maintenance tonight.",
    imports: ["Banner"],
    props: [
      {
        component: "Banner",
        rows: [
          { name: "tone", type: '"warning" | "danger" | "announcement"', default: '"warning"', description: "Problems are alerts; announcements are news." },
          { name: "children", type: "ReactNode", description: "One sentence." },
          { name: "action", type: "{ label, href? | onClick? }", description: "One link or button after the text, like “Update payment”." },
          { name: "onDismiss", type: "() => void", description: "Announcements only. Problems stay until they are fixed." },
          { name: "icon", type: "IconName", description: "Replace the default icon." },
        ],
      },
    ],
    notes: ["Show one banner at a time, above everything else including the top bar."],
    accessibility: ["Warning and danger banners are alerts, so screen readers read them at once. Announcements are polite status messages."],
  },
  {
    slug: "section-message",
    title: "Section message",
    group: "Messages",
    description: "A message about one part of a page, shown in that part: a warning above a form, a tip in a list, a result after an import.",
    imports: ["SectionMessage"],
    props: [
      {
        component: "SectionMessage",
        rows: [
          { name: "tone", type: '"info" | "success" | "warning" | "danger" | "discovery"', default: '"info"', description: "Discovery is for something new to try." },
          { name: "title / children", type: "ReactNode", description: "A short title and the detail." },
          { name: "actions", type: "{ label, href? | onClick? }[]", description: "Links or buttons under the text." },
          { name: "onDismiss", type: "() => void", description: "A close button, for tips people can hide." },
          { name: "icon", type: "IconName", description: "Replace the default icon." },
        ],
      },
    ],
    notes: ["Section messages stay until the situation changes. For news about something that just happened, use a Toast; for a problem with one field, an error under the field."],
  },
  {
    slug: "inline-message",
    title: "Inline message",
    group: "Messages",
    description: "A small message next to the thing it's about, like “2 problems” beside a row. Pressing it shows the details.",
    imports: ["InlineMessage"],
    props: [
      {
        component: "InlineMessage",
        rows: [
          { name: "tone", type: '"info" | "success" | "warning" | "danger" | "discovery"', default: '"info"', description: "Colour and icon." },
          { name: "title", type: "string", description: "The short summary next to the icon." },
          { name: "secondaryText", type: "string", description: "A lighter second part, like “Last checked 2 min ago”." },
          { name: "children", type: "ReactNode", description: "The details, shown in a popup." },
        ],
      },
    ],
  },
  {
    slug: "popup",
    title: "Popup",
    group: "Overlays",
    description: "A small panel next to the control that opened it, for filters, settings or details. The page stays usable.",
    imports: ["Popup"],
    props: [
      {
        component: "Popup",
        rows: [
          { name: "trigger", type: "(props) => ReactElement", description: "Render the control and spread the props on it: (p) => <Button {...p}>Filters</Button>." },
          { name: "children", type: "ReactNode | (close) => ReactNode", description: "The content. A function gets close, for an Apply button." },
          { name: "label", type: "string", description: "Names the popup for screen readers." },
          { name: "open / defaultOpen / onOpenChange", type: "boolean", description: "Control it, or let it manage itself." },
          { name: "placement", type: '{ side?: "top" | "bottom", align?: "start" | "center" | "end" }', description: "Where it sits. It flips when there is no room." },
          { name: "autoFocus", type: "boolean", default: "true", description: "Moves focus to the first control inside." },
          { name: "arrow", type: "boolean", default: "false", description: "A pointer to the trigger." },
        ],
      },
    ],
    notes: ["For a list of actions, use DropdownMenu. For something people must answer before going on, use Dialog."],
    accessibility: ["It is a non-modal dialog. Escape, a press outside or a close inside shut it; closing from inside returns focus to the trigger."],
  },
  {
    slug: "inline-dialog",
    title: "Inline dialog",
    group: "Overlays",
    description: "A popup with an arrow that explains the thing it points at, like a short how-to beside a setting.",
    imports: ["InlineDialog"],
    props: [
      {
        component: "InlineDialog",
        rows: [
          { name: "children", type: "ReactElement", description: "One focusable control, like a Button. It keeps its own onClick." },
          { name: "content", type: "ReactNode", description: "The explanation." },
          { name: "label", type: "string", description: "Names the dialog." },
          { name: "placement / open / onOpenChange", type: "…", description: "As in Popup." },
        ],
      },
    ],
  },
  {
    slug: "drawer",
    title: "Drawer",
    group: "Overlays",
    description: "A panel that slides in from an edge for a task that needs room but keeps people in context: order details, filters on a phone.",
    imports: ["Drawer"],
    props: [
      {
        component: "Drawer",
        rows: [
          { name: "open / onOpenChange", type: "boolean / (open) => void", description: "Controlled." },
          { name: "title / description", type: "ReactNode", description: "The heading and a line under it." },
          { name: "footer", type: "ReactNode", description: "Buttons pinned to the bottom." },
          { name: "side", type: '"right" | "left" | "bottom"', default: '"right"', description: "Left for navigation, right for details, bottom for phones." },
          { name: "size", type: '"sm" | "md" | "lg" | "full"', default: '"md"', description: "22, 28 or 40rem wide (bottom: 40, 60 or 85% tall)." },
        ],
      },
    ],
    accessibility: ["It is a modal dialog: focus stays inside, Escape and the backdrop close it, and focus returns to what opened it."],
  },
  {
    slug: "spotlight",
    title: "Spotlight",
    group: "Overlays",
    description: "A short tour that dims the page and lights up one thing at a time with a card that explains it.",
    imports: ["Spotlight", "type SpotlightStep"],
    props: [
      {
        component: "Spotlight",
        rows: [
          { name: "steps", type: "SpotlightStep[]", description: "{ target: selector or ref, title, content, image? }." },
          { name: "open", type: "boolean", description: "Shows the tour." },
          { name: "onClose", type: '(reason: "done" | "skip") => void', description: "Called after the last step, or when people skip or press Escape." },
          { name: "startAt", type: "number", default: "0", description: "The first step." },
        ],
      },
    ],
    notes: ["Keep tours to two to five steps, show them once after a real change, and always let people skip. Most features should explain themselves without one."],
    accessibility: ["It is a modal dialog named by the step's title. Focus starts on Next; Escape skips."],
  },

  // ---------- Phase 5: navigation, layout, data ----------
  {
    slug: "breadcrumbs",
    title: "Breadcrumbs",
    group: "Navigation",
    description: "Where the current page sits, with a link to each level above it.",
    imports: ["Breadcrumbs", "type Crumb"],
    props: [
      {
        component: "Breadcrumbs",
        rows: [
          { name: "items", type: "{ label, href?, onClick? }[]", description: "From the top down. The last is the current page." },
          { name: "maxItems", type: "number", default: "5", description: "Longer trails fold their middle into “…”, which expands when pressed." },
          { name: "label", type: "string", default: '"Breadcrumbs"', description: "Names the navigation." },
        ],
      },
    ],
  },
  {
    slug: "pagination",
    title: "Pagination",
    group: "Navigation",
    description: "Moves between pages of a long list, showing the first, last and nearby pages.",
    imports: ["Pagination"],
    props: [
      {
        component: "Pagination",
        rows: [
          { name: "page / total", type: "number", description: "The current page from 1, and how many pages." },
          { name: "onChange", type: "(page) => void", description: "Called with the new page." },
          { name: "getHref", type: "(page) => string", description: "Makes pages real links, so people can share them or open them in a new tab." },
          { name: "label", type: "string", default: '"Pagination"', description: "Names the navigation." },
        ],
      },
    ],
    notes: ["DataTable has paging built in. Use Pagination for lists, search results and galleries."],
  },
  {
    slug: "menu",
    title: "Menu",
    group: "Navigation",
    description: "A list of actions or links shown in place, like a settings sidebar or the inside of a popup.",
    imports: ["MenuGroup", "MenuSection", "MenuItem"],
    props: [
      { component: "MenuGroup", extends: "<div>", rows: [{ name: "maxHeight", type: "string", description: "Scrolls past this height." }] },
      { component: "MenuSection", rows: [{ name: "title", type: "string", description: "A small heading; also names the section." }, { name: "separator", type: "boolean", description: "A line above the section." }] },
      {
        component: "MenuItem",
        rows: [
          { name: "children / description", type: "ReactNode", description: "The label and a second line." },
          { name: "icon / after", type: "IconName / ReactNode", description: "An icon at the start, and a count or shortcut at the end." },
          { name: "href / onClick", type: "string / () => void", description: "A link or a button." },
          { name: "selected / disabled", type: "boolean", description: "The current item, and items that can't be used yet." },
        ],
      },
    ],
    notes: ["This is a list, not a pop-up menu. For actions that open from a button, use DropdownMenu, which follows the menu keyboard pattern."],
  },
  {
    slug: "page-header",
    title: "Page and page header",
    group: "Layout and structure",
    description: "The frame of a page's content, and its top: where you are, what the page is, and what you can do.",
    imports: ["Page", "PageHeader"],
    props: [
      {
        component: "Page",
        rows: [
          { name: "width", type: '"fluid" | "wide" | "narrow"', default: '"fluid"', description: "Fluid for tables, wide (1200px) for settings, narrow (720px) for reading and forms." },
          { name: "banner", type: "ReactNode", description: "A Banner above everything." },
          { name: "aside", type: "ReactNode", description: "A Panel beside the content." },
        ],
      },
      {
        component: "PageHeader",
        rows: [
          { name: "title", type: "ReactNode", description: "The page's h1." },
          { name: "breadcrumbs / description", type: "ReactNode", description: "Above and below the title." },
          { name: "actions", type: "ReactNode", description: "Buttons on the right, main action last." },
          { name: "bottomBar", type: "ReactNode", description: "Search and filters under the title." },
          { name: "headingLevel / truncate", type: "1 | 2 / boolean", description: "The heading level, and cutting long titles to one line." },
        ],
      },
    ],
  },
  {
    slug: "panel",
    title: "Panel",
    group: "Layout and structure",
    description: "A side panel beside the page for details of the selected thing. Unlike a Drawer it doesn't cover the page.",
    imports: ["Panel"],
    props: [
      {
        component: "Panel",
        rows: [
          { name: "title / children / footer", type: "ReactNode", description: "Its heading, content, and buttons pinned to the bottom." },
          { name: "onClose", type: "() => void", description: "A close button in the header." },
          { name: "resizable", type: "boolean", description: "Drag the left edge, or focus it and use the arrow keys (Shift for bigger steps)." },
          { name: "defaultWidth / minWidth / maxWidth", type: "number", default: "360 / 280 / 640", description: "In pixels." },
          { name: "onWidthChange", type: "(width) => void", description: "Save the width people chose." },
        ],
      },
    ],
    notes: ["From 900px it sits beside the content and stays in view as the page scrolls. On smaller screens it goes under the content."],
  },
  {
    slug: "code",
    title: "Code",
    group: "Text and data",
    description: "Code in a sentence, and blocks of code with copy, line numbers and highlighted lines.",
    imports: ["Code", "CodeBlock"],
    props: [
      { component: "Code", extends: "<code>", rows: [{ name: "children", type: "ReactNode", description: "A command, a file name, a value." }] },
      {
        component: "CodeBlock",
        rows: [
          { name: "code", type: "string", description: "The code. It is shown as text, never run." },
          { name: "language / title", type: "string", description: "Shown in the bar: a language or a file name." },
          { name: "showLineNumbers", type: "boolean", description: "Numbers each line. They aren't copied." },
          { name: "highlight", type: 'string | number[]', description: "Lines to mark, like \"2-4,7\"." },
          { name: "wrap / hideCopy", type: "boolean", description: "Wrap long lines; hide the copy button." },
        ],
      },
    ],
  },
  {
    slug: "table-tree",
    title: "Table tree",
    group: "Text and data",
    description: "A table whose rows hold rows: categories and products, folders and files, an order and its items.",
    imports: ["TableTree", "type TreeColumn"],
    props: [
      {
        component: "TableTree<T>",
        rows: [
          { name: "items / getKey / getChildren", type: "T[] / (item) => string / (item) => T[] | undefined", description: "The top rows, a key for each, and each row's children." },
          { name: "columns", type: "{ key, header, cell, width?, align? }[]", description: "The first column holds the expand buttons." },
          { name: "label", type: "string", description: "Names the tree." },
          { name: "expanded / defaultExpanded / onExpandedChange", type: "string[]", description: "Which rows are open." },
        ],
      },
    ],
    accessibility: ["It is a WAI-ARIA treegrid: one tab stop; arrows move between rows; Right opens a row or moves into it; Left closes it or moves to its parent."],
  },
  {
    slug: "sortable-list",
    title: "Sortable list",
    group: "Text and data",
    description: "A list people put in order by dragging, or with the keyboard: delivery stops, menu items, priorities.",
    imports: ["SortableList"],
    props: [
      {
        component: "SortableList<T>",
        rows: [
          { name: "items / getKey / renderItem", type: "T[] / (item) => string / (item) => ReactNode", description: "The items and how each looks." },
          { name: "getLabel", type: "(item) => string", description: "A short name for announcements: “Moved Pune to position 2 of 4”." },
          { name: "onReorder", type: "(items) => void", description: "The items in their new order." },
          { name: "label", type: "string", description: "Names the list." },
        ],
      },
    ],
    accessibility: ["Every drag can be done with the keyboard: Space picks up, arrows move, Space drops, Escape puts it back. Each step is announced."],
  },
  // ---------- AI ----------
  {
    slug: "ai-rules",
    title: "AI rules panels",
    group: "AI",
    description: "Four panels that state how your AI behaves, each with a small live example. Put them on an onboarding screen, a settings page or your own guidelines.",
    imports: ["AiRules", "AiRulePanel"],
    props: [
      { component: "AiRules", extends: "<div>", rows: [{ name: "headingLevel", type: "2 | 3 | 4", default: "3", description: "The heading level of each panel title, so the panels fit your page outline." }, className] },
      {
        component: "AiRulePanel",
        extends: "<article>",
        rows: [
          { name: "tone", type: '"source" | "confidence" | "approve" | "prompts"', description: "The panel colour. Each tone is a deep shade that keeps white text above 4.5:1 in both themes." },
          { name: "title / description", type: "ReactNode", description: "The rule, and one or two sentences on what it means for people." },
          { name: "icon", type: "IconName", description: "A small icon above the title." },
          { name: "children", type: "ReactNode", description: "A live example of the rule, built from Neev components." },
          { name: "headingLevel", type: "2 | 3 | 4", default: "3", description: "The heading level of the title." },
        ],
      },
    ],
    notes: ["AiRules is the preset set of four: Show the source, Design for being wrong, Keep people in charge, Teach by example. Build your own set from AiRulePanel."],
    accessibility: ["Each panel is an article named by its heading, so screen reader users can jump between rules.", "The examples inside are real controls, not pictures, so they work with a keyboard."],
  },
  {
    slug: "chatbot",
    title: "Chatbot",
    group: "AI",
    description: "A small assistant that opens from a button in the corner of any page. People can keep using the page while it is open.",
    imports: ["Chatbot", "createMockResponder"],
    props: [
      {
        component: "Chatbot",
        rows: [
          { name: "respond", type: "Responder", description: "Your AI. See Chat engine for how to connect a model." },
          { name: "title / subtitle", type: "string", default: '"Assistant"', description: "The name in the header, and a line under it. Say it is AI." },
          { name: "greeting", type: "ReactNode", description: "The first thing people read." },
          { name: "suggestions", type: "PromptSuggestion[]", description: "Questions it answers well, as buttons." },
          { name: "limits", type: "string[]", description: "What it will not do, said before anyone asks." },
          { name: "launcherLabel", type: "string", default: '"Ask AI"', description: "The text on the corner button." },
          { name: "attachments", type: "boolean | string", default: "false", description: "Lets people attach files. A string sets the accepted types." },
          { name: "open / defaultOpen / onOpenChange", type: "boolean", description: "Control it yourself, or let it manage its own state." },
          { name: "hideLauncher", type: "boolean", default: "false", description: "Hide the corner button and open it from your own control." },
          className,
        ],
      },
    ],
    accessibility: [
      "The panel is a non-modal dialog named by its title. Opening it moves focus to the message box; Escape closes it and returns focus to the launcher.",
      "Replies are announced once they finish, not word by word.",
    ],
  },
  {
    slug: "assistant-chat",
    title: "Assistant chat",
    group: "AI",
    description: "A full-page AI chat with a list of conversations, a model picker, streaming answers, reasoning, sources, editing and retry.",
    imports: ["AssistantChat", "createMockResponder"],
    props: [
      {
        component: "AssistantChat",
        rows: [
          { name: "respond", type: "Responder", description: "Your AI. It receives the chosen model as options.model." },
          { name: "assistantName", type: "string", default: '"Assistant"', description: "Read before each reply and used in the message box placeholder." },
          { name: "greeting", type: "ReactNode", default: '"What can I help with?"', description: "The headline on a new chat." },
          { name: "suggestions / limits", type: "PromptSuggestion[] / string[]", description: "Shown on a new chat." },
          { name: "models / defaultModel", type: "ModelOption[] / string", description: "Models people can pick between. Leave out to hide the picker." },
          { name: "attachments", type: "boolean | string", default: "false", description: "Lets people attach files." },
          { name: "storageKey", type: "string", description: "Keeps conversations in this browser under this key, so they survive a reload. Leave out to keep nothing." },
          { name: "initialConversations", type: "Conversation[]", description: "Conversations to start with, from your own storage." },
          { name: "disclaimer", type: "ReactNode", description: "The line under the message box. Defaults to a note that AI can make mistakes." },
          { name: "headingLevel", type: "1 | 2", default: "1", description: "The level of the chat title. Use 2 inside a page that has its own h1." },
          className,
        ],
      },
    ],
    notes: ["It fills the height of the screen. On screens under 900px the conversation list moves into a drawer opened from the top bar.", "See the full example for a working page."],
    accessibility: ["The conversation list is a navigation landmark; the current chat is marked with aria-current.", "The drawer is a native modal dialog, so focus stays inside it until it closes."],
  },
  {
    slug: "chat-thread",
    title: "Chat thread",
    group: "AI",
    description: "The messages in a conversation, and each message's actions. Use it to build your own chat layout.",
    imports: ["ChatThread", "Message", "MessageActions", "type ChatMessage"],
    props: [
      {
        component: "ChatThread",
        extends: "<div>",
        rows: [
          { name: "messages", type: "ChatMessage[]", description: "The conversation. useChat gives you this." },
          { name: "activity", type: "string", description: "What the AI is doing while it streams, like “Reading 3 files”." },
          { name: "assistantName / avatar", type: "string / ReactNode", description: "The assistant's name and picture. The avatar defaults to the AI mark." },
          { name: "onRetry / onEdit / onFeedback", type: "function", description: "Turn on retry for the last reply, editing your own messages, and thumbs up or down." },
          { name: "empty", type: "ReactNode", description: "Shown before the first message: a greeting and suggestions." },
          { name: "label", type: "string", description: "Names the conversation for screen readers." },
        ],
      },
      {
        component: "ChatMessage",
        rows: [
          { name: "role", type: '"user" | "assistant"', description: "Who wrote it." },
          { name: "content", type: "string", description: "Markdown text." },
          { name: "status", type: '"streaming" | "done" | "stopped" | "error"', description: "Where the reply is." },
          { name: "reasoning / reasoningMs", type: "string / number", description: "Visible reasoning, folded under “Thought for 4s”." },
          { name: "steps", type: "AgentStep[]", description: "What an agent did: searched, read a file, called a tool." },
          { name: "sources", type: "Source[]", description: "Where the answer came from. [1] in the text links to source 1." },
          { name: "error / feedback / attachments", type: "string / \"up\" | \"down\" / Attachment[]", description: "The error to show, the person's rating, and attached files." },
        ],
      },
    ],
    accessibility: [
      "The thread is a log. It announces a reply once, when it finishes, instead of every word as it streams.",
      "It follows new text only while you are at the bottom. Scroll up to read and it stays put; a Latest button takes you back.",
      "Each message is an article named “You said” or “Assistant said”.",
    ],
  },
  {
    slug: "chat-composer",
    title: "Chat composer",
    group: "AI",
    description: "Where people write to the AI. Enter sends, Shift+Enter adds a line, and the send button becomes Stop while an answer streams.",
    imports: ["ChatComposer"],
    props: [
      {
        component: "ChatComposer",
        rows: [
          { name: "onSend", type: "(text, attachments) => void", description: "Called with the text and any attached files." },
          { name: "busy / onStop", type: "boolean / () => void", description: "While busy, the send button stops the answer. Escape stops it too." },
          { name: "placeholder / label", type: "string", default: '"Ask anything" / "Message"', description: "The hint inside the box, and its accessible name." },
          { name: "attachments", type: "boolean | string", default: "false", description: "Shows an attach button. A string like \"image/*,.pdf\" limits the types." },
          { name: "tools", type: "ReactNode", description: "Controls beside the send button, like a model picker." },
          { name: "disclaimer", type: "ReactNode", description: "A short line under the box. Say that AI can be wrong." },
          { name: "draft / draftKey", type: "string / string | number", description: "Start with this text. Change draftKey to set it again." },
          { name: "disabled / autoFocus", type: "boolean", description: "Standard behaviour." },
          className,
        ],
      },
    ],
    accessibility: ["The send and stop buttons have names, not just icons.", "The box grows with the text, up to 12rem, then scrolls."],
  },
  {
    slug: "use-chat",
    title: "Chat engine",
    group: "AI",
    description: "useChat keeps a conversation and streams replies from your AI. Connect any model by writing one function, a responder.",
    imports: ["useChat", "createMockResponder", "textStreamResponder", "type Responder"],
    props: [
      {
        component: "useChat(options)",
        rows: [
          { name: "respond", type: "Responder", description: "(messages, { signal, model }) => Promise<string> | AsyncIterable<ChatChunk>. Return the answer, or stream it in pieces." },
          { name: "initialMessages", type: "ChatMessage[]", description: "A conversation to continue." },
          { name: "onError / onFinish", type: "function", description: "Hear about errors, and save the conversation when a reply finishes." },
        ],
      },
      {
        component: "What it returns",
        rows: [
          { name: "messages / status / activity", type: "ChatMessage[] / \"idle\" | \"streaming\" / string", description: "The conversation and what is happening now." },
          { name: "send(text, attachments?)", type: "function", description: "Adds your message and asks for a reply." },
          { name: "stop()", type: "function", description: "Aborts the reply. What arrived so far stays, marked as stopped." },
          { name: "retry() / edit(id, text)", type: "function", description: "Ask again, or change a message and ask again from there." },
          { name: "setFeedback(id, value) / clear() / setMessages()", type: "function", description: "Rate a reply, start over, or replace the conversation." },
        ],
      },
      {
        component: "ChatChunk",
        rows: [
          { name: "string", type: "string", description: "A piece of the answer." },
          { name: '{ type: "status", text }', type: "object", description: "What the AI is doing, shown with a moving mark: “Searching orders”." },
          { name: '{ type: "reasoning", text }', type: "object", description: "Visible reasoning." },
          { name: '{ type: "step", step }', type: "object", description: "Adds an agent step, or updates one with the same id." },
          { name: '{ type: "sources", sources }', type: "object", description: "Where the answer came from." },
          { name: '{ type: "error", message }', type: "object", description: "Ends the reply with an error and a Try again button." },
        ],
      },
    ],
    notes: [
      "createMockResponder(reply, { speed }) streams a written reply, for prototypes and tests.",
      "textStreamResponder({ url }) posts { messages } to your own API route and streams the plain-text response. Keep API keys on your server; never put them in the browser.",
    ],
  },
  {
    slug: "markdown",
    title: "Markdown",
    group: "AI",
    description: "Shows a model's markdown answer safely: headings, lists, tables, code, links and citations. Raw HTML is shown as text, never run.",
    imports: ["Markdown", "CodeBlock"],
    props: [
      {
        component: "Markdown",
        rows: [
          { name: "children", type: "string", description: "The markdown. It renders while it streams, including an unfinished code block." },
          { name: "sources", type: "Source[]", description: "Turns [1], [2]… in the text into citations that point at these sources." },
          className,
        ],
      },
      { component: "CodeBlock", rows: [{ name: "code / language", type: "string", description: "The code, and its language shown in the bar. Has a copy button." }] },
    ],
    notes: ["Supports headings, bold, italic, inline code, code blocks, lists, quotes, tables, rules and links. Links work only for http, https, mailto and relative addresses."],
    accessibility: ["It builds React elements, not HTML strings, so a model cannot inject a script or a fake button."],
  },
  {
    slug: "sources",
    title: "Sources",
    group: "AI",
    description: "Shows where an answer came from, with the quote that supports it highlighted, so people can check it.",
    imports: ["SourceList", "Citation", "type Source"],
    props: [
      { component: "SourceList", extends: "<section>", rows: [{ name: "sources", type: "Source[]", description: "The sources, in citation order." }, { name: "label", type: "string", default: '"Sources"', description: "The heading." }, className] },
      {
        component: "Source",
        rows: [
          { name: "id / title", type: "string", description: "A key, and the name people see." },
          { name: "url", type: "string", description: "Opens the source. Leave out for private files." },
          { name: "meta", type: "string", description: "Where in the source: “Clause 9.2, page 14”." },
          { name: "excerpt / highlight", type: "string", description: "A short quote, and the words in it that support the answer." },
        ],
      },
    ],
  },
  {
    slug: "approval-card",
    title: "Approval card",
    group: "AI",
    description: "Asks people before the AI does something that matters: sending, paying, deleting, publishing.",
    imports: ["ApprovalCard"],
    props: [
      {
        component: "ApprovalCard",
        extends: "<section>",
        rows: [
          { name: "title", type: "ReactNode", description: "What the AI wants to do, as a verb: “Send 3 restock emails”." },
          { name: "description / children", type: "ReactNode", description: "Why, and the details to check: who, what, how much." },
          { name: "risk", type: '"reversible" | "irreversible"', default: '"reversible"', description: "Irreversible adds a warning that it cannot be undone." },
          { name: "state", type: '"pending" | "approved" | "rejected"', default: '"pending"', description: "Once decided, the buttons give way to what happened." },
          { name: "onApprove / onReject / onEdit", type: "() => void", description: "Edit lets people change the details before approving." },
          { name: "approveLabel / rejectLabel", type: "string", default: '"Approve" / "Not now"', description: "Name the action: “Send emails”." },
          { name: "approvedMessage / rejectedMessage", type: "ReactNode", description: "Said afterwards, like “Sent. Undo within 30 seconds.”" },
        ],
      },
    ],
    accessibility: ["The card is a region named by its title. The result after a decision is a status message, so it is announced."],
  },
  {
    slug: "confidence",
    title: "Confidence",
    group: "AI",
    description: "Says how sure the AI is, in words and a three-step meter, and what to do when it is not sure.",
    imports: ["Confidence"],
    props: [
      {
        component: "Confidence",
        rows: [
          { name: "level", type: '"high" | "medium" | "low"', description: "Shown as words, a meter and a colour. Never colour alone." },
          { name: "reason", type: "ReactNode", description: "Why: “Two sources agree.”" },
          { name: "action", type: "ReactNode", description: "What to do about it, like a button to check the source." },
          className,
        ],
      },
    ],
  },
  {
    slug: "prompt-suggestions",
    title: "Prompt suggestions",
    group: "AI",
    description: "Shows people what the AI does well, as questions they can send with one press, and what it cannot do.",
    imports: ["PromptSuggestions"],
    props: [
      {
        component: "PromptSuggestions",
        rows: [
          { name: "suggestions", type: "{ prompt, label?, icon? }[]", description: "The prompt is sent; the label is shown if it differs." },
          { name: "onPick", type: "(prompt: string) => void", description: "Called with the prompt." },
          { name: "layout", type: '"list" | "chips" | "grid"', default: '"list"', description: "A list in narrow panels, chips under an answer, a grid on an empty page." },
          { name: "limits", type: "string[]", description: "What it cannot do, listed under the suggestions." },
          className,
        ],
      },
    ],
  },
  {
    slug: "ai-indicators",
    title: "AI indicators",
    group: "AI",
    description: "Small parts that say AI is involved and what it is doing: the mark, the label, the status line, reasoning and agent steps.",
    imports: ["AiMark", "AiLabel", "AiStatus", "Reasoning", "AgentSteps"],
    props: [
      { component: "AiMark", rows: [{ name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "The assistant's mark. Decorative unless you give it a label." }, { name: "label", type: "string", description: "An accessible name, when the mark stands alone." }] },
      { component: "AiLabel", rows: [{ name: "children", type: "ReactNode", default: '"AI"', description: "Put it next to anything AI wrote or changed." }, { name: "note", type: "string", default: '"Made with AI. It can make mistakes…"', description: "Explains it, in a tooltip and to screen readers." }] },
      { component: "AiStatus", rows: [{ name: "children", type: "ReactNode", default: '"Thinking"', description: "Say exactly what is happening: “Reading 3 invoices”, not “Loading”." }] },
      { component: "Reasoning", rows: [{ name: "children", type: "string", description: "The model's reasoning, folded by default." }, { name: "durationMs / streaming", type: "number / boolean", description: "Shows “Thought for 4s”, or “Thinking” while it streams." }] },
      { component: "AgentSteps", rows: [{ name: "steps", type: "AgentStep[]", description: "Each step's label, status (running, done, error) and an optional detail line." }] },
    ],
    accessibility: ["The status line is a polite live region.", "Step status is shown by an icon and said in text to screen readers."],
  },

  {
    slug: "generating-border",
    title: "Generating border",
    group: "AI",
    description: "A border that turns in the AI colours while AI writes into something, and settles into a hairline when it stops.",
    imports: ["GeneratingBorder"],
    props: [
      {
        component: "GeneratingBorder",
        rows: [
          { name: "active", type: "boolean", description: "True while AI is writing into the content." },
          { name: "children", type: "ReactNode", description: "The field, card or document being written." },
          { name: "radius", type: '"sm" | "md" | "lg" | "xl"', default: '"lg"', description: "Match the radius of what it wraps." },
          { name: "label", type: "string", default: '"AI is writing"', description: "Said to screen readers while active." },
        ],
      },
    ],
    notes: ["Use one at a time, only while AI is actually writing. Pair it with an AiStatus that says what is happening. With reduced motion it stays still."],
  },
  {
    slug: "ai-button",
    title: "AI button",
    group: "AI",
    description: "A button that starts something AI does, like “Summarise” or “Draft reply”. Its gradient mark says AI before the words do.",
    imports: ["AiButton"],
    props: [
      {
        component: "AiButton",
        extends: "<button>",
        rows: [
          { name: "appearance", type: '"subtle" | "bold"', default: '"subtle"', description: "Bold is for the one AI entry point on a screen." },
          { name: "size", type: '"sm" | "md"', default: '"md"', description: "24 or 32px tall." },
          { name: "working", type: "boolean", description: "The mark turns and the button is disabled while the AI works." },
          { name: "icon", type: "IconName", default: '"spark"', description: "The mark's icon." },
        ],
      },
    ],
    notes: ["Name the result, not the technology: “Summarise order notes”, not “Use AI”."],
  },
  {
    slug: "ai-skill-tag",
    title: "AI skill tag",
    group: "AI",
    description: "Names a skill or tool the AI used or will use, so people see how it got an answer and can turn a skill off.",
    imports: ["AiSkillTag"],
    props: [
      {
        component: "AiSkillTag",
        rows: [
          { name: "children", type: "ReactNode", description: "The skill, like “Search orders”." },
          { name: "icon", type: "IconName", default: '"zap"', description: "An icon for the skill." },
          { name: "onRemove", type: "() => void", description: "A button named “Turn off {skill}”." },
        ],
      },
    ],
  },
  {
    slug: "ai-suggestion",
    title: "AI suggestion",
    group: "AI",
    description: "A suggestion people review before anything changes: use it, edit it, try another, or discard it.",
    imports: ["AiSuggestion"],
    props: [
      {
        component: "AiSuggestion",
        rows: [
          { name: "title / children", type: "ReactNode", description: "What it is, and the suggested content." },
          { name: "original", type: "ReactNode", description: "What it would replace, struck through for comparison." },
          { name: "onAccept / onDiscard", type: "() => void", description: "Required. Nothing changes until people choose." },
          { name: "onEdit / onRetry", type: "() => void", description: "Edit before using; ask for another version." },
          { name: "acceptLabel", type: "string", default: '"Use this"', description: "Name the result: “Send reply”, “Replace description”." },
          { name: "working", type: "boolean", description: "Shows the generating border while a new version comes." },
        ],
      },
    ],
  },
];

export const pageBySlug = (slug: string) => pages.find((p) => p.slug === slug);
