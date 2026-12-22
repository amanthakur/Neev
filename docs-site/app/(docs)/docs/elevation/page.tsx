import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/prose";
import { DoDont, SpecTable } from "@/components/spec";

export const metadata: Metadata = { title: "Elevation", description: "Surfaces, shadows and layers: how Neev shows what sits above what." };

const SURFACES: [string, string, string, string?][] = [
  ["Sunken", "surface-sunken", "A well below the page that holds grouped things: a kanban column, a list of attachments."],
  ["Default", "bg", "The page itself."],
  ["Raised", "surface-raised", "Cards that can be dragged or opened. Pairs with the raised shadow.", "shadow-raised"],
  ["Overlay", "surface-overlay", "Anything that floats over the page: menus, popups, dialogs, drawers, flags.", "shadow-overlay"],
];

export default function Elevation() {
  return (
    <article>
      <PageHeader
        title="Elevation"
        lede="Elevation tells people what is on top, what they can move and what will go away. Neev has four surfaces, each with a shadow, a hover and a pressed state."
      />

      <Section title="Surfaces" id="surfaces">
        <div className="f-surfaces">
          {SURFACES.map(([name, bg, , shadow]) => (
            <div key={name} className="f-surface" style={{ background: `var(--nv-${bg})`, boxShadow: shadow ? `var(--nv-${shadow})` : "inset 0 0 0 1px var(--nv-line)" }}>
              <strong>{name}</strong>
              <code>--nv-{bg}</code>
            </div>
          ))}
        </div>
        <SpecTable
          label="Surfaces"
          head={["Surface", "Background", "Shadow", "Use for"]}
          rows={SURFACES.map(([name, bg, use, shadow]) => [name, <code key="b">--nv-{bg}</code>, shadow ? <code key="s">--nv-{shadow}</code> : "None", use])}
        />
        <p>
          In the dark theme, higher surfaces are lighter, because shadows barely show on a dark page. Use the tokens and both themes are handled.
        </p>
      </Section>

      <Section title="Hover and pressed" id="states">
        <p>
          Every surface has its own hover and pressed colours, so a clickable card on a raised surface and a menu item on an overlay both respond the same
          way: <code>--nv-surface-hover</code>, <code>--nv-raised-hover</code>, <code>--nv-overlay-hover</code>, and the matching <code>-pressed</code> tokens.
          The <code>Pressable</code> primitive applies them for you.
        </p>
      </Section>

      <Section title="Overflow" id="overflow">
        <p>
          When content scrolls past an edge, a soft shadow shows there is more. Add the <code>nv-overflow-shadow</code> class to any horizontal scroll area; for
          a fixed edge, use <code>--nv-shadow-overflow</code>. Scroll this row sideways and watch both edges.
        </p>
        <div className="f-overflow nv-overflow-shadow" role="region" aria-label="Wide content that scrolls" tabIndex={0}>
          <div className="f-overflow__inner">
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
        </div>
      </Section>

      <Section title="Layers" id="layers">
        <p>When two floating things meet, the layer token decides which is on top. Use these instead of guessing a z-index.</p>
        <SpecTable
          label="Layers"
          head={["Token", "Value", "Holds"]}
          rows={[
            ["z-sticky", "100", "Sticky table headers and toolbars."],
            ["z-nav", "200", "The top bar and the sidebar on small screens."],
            ["z-popup", "400", "Menus, popups, inline dialogs, date pickers."],
            ["z-drawer", "500", "Drawers."],
            ["z-dialog", "600", "Modal dialogs."],
            ["z-flag", "700", "Flags and toasts, which must show over dialogs."],
            ["z-spotlight", "800", "Onboarding spotlights."],
            ["z-tooltip", "900", "Tooltips, always on top."],
          ].map(([k, v, use]) => [<code key="k">--nv-{k}</code>, v, use])}
        />
      </Section>

      <Section title="Edges and small shadows" id="edges">
        <p>
          Cards have no outline. A wide, faint indigo shadow draws their edge, so they sit just above the page. Things people press get a real edge and a
          shadow that reads as a physical button.
        </p>
        <SpecTable
          label="Edge and small shadow tokens"
          head={["Token", "Use"]}
          rows={[
            [<code key="a">--nv-shadow-xs</code>, "Cards and panels at rest. It also draws their edge."],
            [<code key="b">--nv-shadow-button</code>, "Secondary buttons, with --nv-line-strong as the edge."],
            [<code key="c">--nv-shadow-button-fill</code>, "Primary and danger buttons: a soft drop and an inner highlight."],
            [<code key="d">--nv-line-strong</code>, "The edge of anything pressable that has no fill."],
          ]}
        />
      </Section>

      <Section title="Guidelines" id="guidelines">
        <DoDont
          doThis={<p>Let cards rest on --nv-shadow-xs. Raise further only what people can pick up or open.</p>}
          notThis={<p>Don’t give a resting card a bigger shadow for decoration, or an outline as well as its shadow.</p>}
        />
        <DoDont
          doThis={<p>Pair a surface with its own shadow: overlay background with the overlay shadow.</p>}
          notThis={<p>Don’t put an overlay shadow on a card in the page; people will think it can be dismissed.</p>}
        />
      </Section>
    </article>
  );
}
