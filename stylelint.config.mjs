// Keeps the component styles on the scale. Spacing comes from the --nv-space tokens; a few half steps are allowed where
// a control has to line up with its own text or icon, and 1 to 3px where something is nudged by eye. Everything else is
// a mistake or a missing token.
const HALF_STEPS = ["0.0625", "0.1875", "0.625", "0.6875", "0.875", "1.125", "1.1875", "1.375", "1.625", "1.75", "1.875"];
// Room kept free for something that is placed on top, like the button inside a field.
const ROOM = ["1.85", "2.25", "2.75", "3.25", "4.25", "6"];
const rem = [...HALF_STEPS, ...ROOM].map((n) => n.replace(".", "\\.")).join("|");
const offScale = new RegExp(`(?<![\\w.])(?!(?:${rem})rem\\b|(?:1|1\\.5|3)px\\b)(?:\\d*\\.)?\\d+(?:rem|px)\\b`);

export default {
  rules: {
    "declaration-property-value-disallowed-list": [
      { "/^(margin|padding)/": [offScale], "/^((row|column)-)?gap$/": [offScale] },
      { message: (property, value) => `${property}: ${value} is not on the spacing scale. Use a --nv-space token.` },
    ],
    // The four breakpoints, and 480px for the smallest phones. The .98 forms are "narrower than".
    "media-feature-name-value-allowed-list": [
      { "min-width": ["640px", "900px", "1200px", "1440px"], "max-width": ["479.98px", "639.98px", "899.98px", "1199.98px", "1439.98px"] },
      { message: (name, value) => `${name}: ${value} is not a Neev breakpoint.` },
    ],
  },
};
