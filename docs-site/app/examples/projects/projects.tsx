"use client";

// Example project board. Cards move by drag and drop, or from each card's menu, which also
// works with a keyboard and a screen reader. Tasks are made up.
import { useState, type DragEvent } from "react";
import {
  Avatar,
  Badge,
  Button,
  CounterLabel,
  DataGrid,
  DateLabel,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EventCalendar,
  Input,
  SearchField,
  SegmentedControl,
  toast,
} from "neev";
import { AppShell } from "../_shell/app-shell";
import "./projects.css";

const STATUSES = ["To do", "In progress", "Review", "Done"] as const;
type Status = (typeof STATUSES)[number];
type Task = { id: string; title: string; status: Status; owner: string; due: string; label: string };

const FIRST: Task[] = [
  { id: "t1", title: "Photograph the indigo dabu range", status: "To do", owner: "Zoya Khan", due: "2026-12-22", label: "Catalogue" },
  { id: "t2", title: "Write descriptions for 12 new stoles", status: "To do", owner: "Kabir Mehta", due: "2026-12-24", label: "Catalogue" },
  { id: "t3", title: "Reorder natural indigo from Bagru", status: "In progress", owner: "Meera Iyer", due: "2026-12-19", label: "Supplies" },
  { id: "t4", title: "Set up Diwali return labels", status: "In progress", owner: "Rohan Das", due: "2026-12-17", label: "Shipping" },
  { id: "t5", title: "Review wholesale price list", status: "Review", owner: "Meera Iyer", due: "2026-12-20", label: "Wholesale" },
  { id: "t6", title: "Fix the size chart on mobile", status: "Review", owner: "Kabir Mehta", due: "2026-12-18", label: "Website" },
  { id: "t7", title: "Ship the Mumbai pop-up stock", status: "Done", owner: "Rohan Das", due: "2026-12-12", label: "Shipping" },
];
const TONES: Record<string, "accent" | "info" | "success" | "warning" | "neutral"> = { Catalogue: "accent", Supplies: "warning", Shipping: "info", Wholesale: "success", Website: "neutral" };

export function Projects() {
  const [tasks, setTasks] = useState(FIRST);
  const [view, setView] = useState("board");
  const [query, setQuery] = useState("");
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<Status | null>(null);
  const [adding, setAdding] = useState<Status | null>(null);
  const [draft, setDraft] = useState("");
  const [announce, setAnnounce] = useState("");

  const shown = tasks.filter((t) => `${t.title} ${t.owner} ${t.label}`.toLowerCase().includes(query.trim().toLowerCase()));
  const move = (id: string, status: Status) => {
    const t = tasks.find((x) => x.id === id);
    if (!t || t.status === status) return;
    setTasks((all) => [...all.filter((x) => x.id !== id), { ...t, status }]);
    setAnnounce(`Moved “${t.title}” to ${status}.`);
  };
  const add = (status: Status) => {
    if (!draft.trim()) return setAdding(null);
    setTasks((all) => [...all, { id: `t${Date.now()}`, title: draft.trim(), status, owner: "Meera Iyer", due: "2026-12-31", label: "Catalogue" }]);
    setAnnounce(`Added “${draft.trim()}” to ${status}.`);
    setDraft("");
    setAdding(null);
  };
  const drop = (e: DragEvent, status: Status) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain") || dragging;
    if (id) move(id, status);
    setDragging(null);
    setOver(null);
  };

  return (
    <AppShell
      page="projects"
      title="Winter catalogue"
      description="7 tasks, due by 31 December"
      actions={
        <SegmentedControl
          size="sm"
          label="View"
          value={view}
          onValueChange={setView}
          options={[
            { value: "board", label: "Board", icon: "layers" },
            { value: "calendar", label: "Calendar", icon: "calendar" },
            { value: "list", label: "List", icon: "table" },
          ]}
        />
      }
    >
      <div className="pb__tools">
        <SearchField value={query} onChange={setQuery} label="Filter tasks" placeholder="Filter by task, person or label" size="sm" />
      </div>
      <p className="nv-sr-only" role="status">
        {announce}
      </p>

      {view === "board" && (
        <div className="pb__board">
          {STATUSES.map((status) => {
            const cards = shown.filter((t) => t.status === status);
            return (
              <section
                key={status}
                className="pb__col"
                aria-labelledby={`col-${status}`}
                data-over={over === status || undefined}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(status);
                }}
                onDragLeave={() => setOver((o) => (o === status ? null : o))}
                onDrop={(e) => drop(e, status)}
              >
                <header className="pb__col-head">
                  <h2 id={`col-${status}`}>{status}</h2>
                  <CounterLabel count={cards.length} label="tasks" />
                  <Button size="icon-xs" variant="ghost" icon="plus" aria-label={`Add a task to ${status}`} onClick={() => setAdding(status)} />
                </header>
                <ul className="pb__cards">
                  {cards.map((t) => (
                    <li
                      key={t.id}
                      className="pb__card"
                      draggable
                      data-dragging={dragging === t.id || undefined}
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", t.id);
                        e.dataTransfer.effectAllowed = "move";
                        setDragging(t.id);
                      }}
                      onDragEnd={() => {
                        setDragging(null);
                        setOver(null);
                      }}
                    >
                      <div className="pb__card-top">
                        <Badge size="sm" shape="rounded" tone={TONES[t.label] ?? "neutral"}>
                          {t.label}
                        </Badge>
                        <DropdownMenu>
                          <DropdownMenuTrigger size="icon-xs" variant="ghost" icon="more" aria-label={`Actions for ${t.title}`} />
                          <DropdownMenuContent align="end" label={`Actions for ${t.title}`}>
                            <DropdownMenuLabel>Move to</DropdownMenuLabel>
                            {STATUSES.filter((s) => s !== t.status).map((s) => (
                              <DropdownMenuItem key={s} icon="arrow-right" onSelect={() => move(t.id, s)}>
                                {s}
                              </DropdownMenuItem>
                            ))}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              icon="trash"
                              tone="danger"
                              onSelect={() => {
                                setTasks((all) => all.filter((x) => x.id !== t.id));
                                toast("Task deleted", { action: { label: "Undo", onClick: () => setTasks((all) => [...all, t]) } });
                              }}
                            >
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <p className="pb__title">{t.title}</p>
                      <div className="pb__card-foot">
                        <DateLabel value={t.due} due={t.status !== "Done"} />
                        <Avatar name={t.owner} size="sm" />
                      </div>
                    </li>
                  ))}
                </ul>
                {adding === status ? (
                  <form
                    className="pb__add"
                    onSubmit={(e) => {
                      e.preventDefault();
                      add(status);
                    }}
                  >
                    <Input size="sm" autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={`New task in ${status}`} placeholder="What needs doing?" onBlur={() => add(status)} onKeyDown={(e) => e.key === "Escape" && setAdding(null)} />
                  </form>
                ) : (
                  cards.length === 0 && <p className="pb__empty">Drop a task here</p>
                )}
              </section>
            );
          })}
        </div>
      )}

      {view === "calendar" && (
        <EventCalendar
          defaultMonth="2026-12"
          defaultSelected="2026-12-18"
          events={shown.map((t) => ({ id: t.id, title: t.title, start: t.due, tone: t.status === "Done" ? "success" : t.status === "Review" ? "warning" : "accent" }))}
          onEventClick={(e) => toast(`Opened “${e.title}”`)}
        />
      )}

      {view === "list" && (
        <DataGrid
          label="Tasks"
          rows={shown}
          onRowsChange={(rows) => setTasks((all) => all.map((t) => rows.find((r) => r.id === t.id) ?? t))}
          columns={[
            { key: "title", label: "Task", editable: true, validate: (v) => (v.trim() ? undefined : "A task needs a name.") },
            { key: "status", label: "Status", type: "select", options: [...STATUSES], editable: true, width: "9rem" },
            { key: "owner", label: "Owner", type: "select", options: ["Meera Iyer", "Kabir Mehta", "Rohan Das", "Zoya Khan"], editable: true, width: "10rem" },
            { key: "due", label: "Due", editable: true, width: "8rem", validate: (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? undefined : "Use a date like 2026-12-24.") },
          ]}
        />
      )}
    </AppShell>
  );
}
