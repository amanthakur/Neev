import axe from "axe-core";

/** axe violations as readable strings. Colour contrast is checked against the tokens in tokens.test.ts,
 *  because jsdom does not compute styles. */
export async function axeViolations(container: Element) {
  const result = await axe.run(container, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
  return result.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`);
}
