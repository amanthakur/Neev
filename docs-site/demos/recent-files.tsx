"use client";

import { RecentFiles, toast } from "@amanthakur/neev";

export default function RecentFilesDemo() {
  const open = (name: string) => () => toast(`Opens ${name}`);
  return (
    <div className="demo-stack">
      <RecentFiles
        headingLevel={3}
        files={[
          { id: "1", name: "January stock count", when: "2 hours ago", icon: "table", onSelect: open("January stock count") },
          { id: "2", name: "Bagru price list.pdf", when: "Yesterday", icon: "doc", onSelect: open("Bagru price list.pdf") },
          { id: "3", name: "Indigo dabu photos", when: "Friday", icon: "image", onSelect: open("Indigo dabu photos") },
        ]}
      />
    </div>
  );
}
