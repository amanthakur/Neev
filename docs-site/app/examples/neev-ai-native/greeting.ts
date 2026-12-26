export const GREETING_ID = "nat-greeting";

/** The hello for an hour of the day. Written plainly, because page.tsx also sends it to the browser as text. */
export function greeting(hour: number) {
  return hour < 5 ? "Hello" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}
