"use client";

// Recordings kept in this browser: play, rename, download or delete, with undo.
import { useEffect, useState } from "react";
import { AudioMessage, Button, InlineEdit, RelativeTime, formatClock, toast } from "@amanthakur/neev";
import { recordings, type StoredRecording } from "./data";

export function Recordings({ version, onRecord }: { version: number; onRecord: () => void }) {
  const [items, setItems] = useState<StoredRecording[] | null>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [error, setError] = useState<string>();

  const load = () =>
    recordings
      .all()
      .then((all) => {
        setItems(all);
        setUrls((old) => {
          const next: Record<string, string> = {};
          for (const r of all) next[r.id] = old[r.id] ?? URL.createObjectURL(r.blob);
          Object.entries(old).forEach(([k, u]) => !next[k] && URL.revokeObjectURL(u));
          return next;
        });
      })
      .catch(() => setError("This browser won’t keep recordings (private browsing can block it). New voice notes still work."));

  useEffect(() => {
    void load();
  }, [version]);

  const remove = async (r: StoredRecording) => {
    await recordings.remove(r.id);
    void load();
    toast(`Deleted “${r.name}”`, {
      action: {
        label: "Undo",
        onClick: () => {
          void recordings.put(r).then(load);
        },
      },
    });
  };
  const rename = async (r: StoredRecording, name: string) => {
    if (!name.trim()) return "Give the recording a name.";
    await recordings.put({ ...r, name: name.trim() });
    void load();
  };

  if (error) return <p className="va-muted">{error}</p>;
  if (!items) return <p className="va-muted">Loading recordings…</p>;
  if (!items.length)
    return (
      <div className="va-empty">
        <p>No recordings yet. Voice notes you keep appear here, saved only in this browser.</p>
        <Button icon="mic" onClick={onRecord}>
          Record a voice note
        </Button>
      </div>
    );

  return (
    <ul className="va-recs">
      {items.map((r) => (
        <li key={r.id}>
          <div className="va-recs__head">
            <InlineEdit label="Recording name" value={r.name} onConfirm={(v) => rename(r, v)} />
            <span className="va-muted">
              <RelativeTime date={r.at} switchAfterDays={7} />, {formatClock(r.duration)}
            </span>
          </div>
          {urls[r.id] && <AudioMessage src={urls[r.id]} duration={r.duration} transcript={r.transcript} from="agent" label={`Recording: ${r.name}`} />}
          <div className="va-recs__actions">
            <Button size="sm" variant="ghost" icon="download" href={urls[r.id]} download={`${r.name.replace(/[^\w\s-]/g, "").trim() || "recording"}.${r.type.includes("mp4") ? "m4a" : r.type.includes("ogg") ? "ogg" : "webm"}`}>
              Download
            </Button>
            <Button size="sm" variant="ghost" icon="trash" onClick={() => void remove(r)} aria-label={`Delete ${r.name}`}>
              Delete
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
