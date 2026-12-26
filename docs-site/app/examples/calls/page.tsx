import type { Metadata } from "next";
import { Calls } from "./calls";

export const metadata: Metadata = {
  title: "Example calls",
  description: "The start of a call app, built with Neev: check your camera, light the windows of the people you want, and call one of them or all of them.",
};

export default function CallsPage() {
  return <Calls />;
}
