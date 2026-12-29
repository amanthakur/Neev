"use client";

import { EventCalendar, toast } from "@amanthakur/neev";

export default function EventCalendarDemo() {
  return (
    <div className="demo-wide">
      <EventCalendar
        defaultMonth="2026-12"
        defaultSelected="2026-12-18"
        onEventClick={(e) => toast(`Opened “${e.title}”`)}
        events={[
          { id: "1", title: "Dye batch: indigo", start: "2026-12-18T09:30" },
          { id: "2", title: "Wholesale call, Kalpana Home", start: "2026-12-18T15:00", tone: "success" },
          { id: "3", title: "Pickup: Delhivery", start: "2026-12-18T17:00", tone: "neutral" },
          { id: "4", title: "Photo shoot", start: "2026-12-22", tone: "warning" },
          { id: "5", title: "Invoice due: Sutra Stores", start: "2026-12-10", tone: "danger" },
          { id: "6", title: "Studio closed", start: "2026-12-25", tone: "neutral" },
        ]}
      />
    </div>
  );
}
