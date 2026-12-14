/** Joins class names, skipping empty ones. Neev's styles live in a cascade layer, so a class you
 *  pass in always beats the default without needing a merge step. */
export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}
