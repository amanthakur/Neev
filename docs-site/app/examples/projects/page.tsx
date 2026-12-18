import type { Metadata } from "next";
import { Projects } from "./projects";

export const metadata: Metadata = { title: "Example project board", description: "A project board built with Neev: drag cards between columns or move them from a menu, and switch to a calendar or an editable list." };

export default function ProjectsPage() {
  return <Projects />;
}
