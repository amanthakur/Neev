"use client";

// After a call: what Lekha kept. Every note leads back to the words it came from, so people can check her.
import { useMemo, useRef, useState, useSyncExternalStore, useEffect } from "react";
import { Button, Checkbox, CopyButton, Dialog, DialogClose, DialogContent, DialogFooter, Icon, InlineEdit, SkipLink, ThemeToggle, Toaster, formatClock, toast, useTextToSpeech } from "@amanthakur/neev";
import { bookmark } from "@amanthakur/neev/icons";
import { LekhaFace, NoteMark } from "../_calls/lekha";
import { Face, who, type PersonId } from "../_calls/people";
import { dueText, forget, makeCall, ownerName, readKept, type CallKind, type Kept, type NoteKind } from "../_calls/scripts";
import "../_calls/calls.css";

const never = () => () => {};
const ALL: PersonId[] = ["kabir", "asha", "sunita", "dev", "farah"];
const GROUPS: { kind: NoteKind; title: string }[] = [
  { kind: "decision", title: "Decisions" },
  { kind: "task", title: "Tasks" },
  { kind: "question", title: "Still open" },
];

function useKept(): Kept {
  const raw = useSyncExternalStore(never, readKept, () => "");
  const search = useSyncExternalStore(never, () => window.location.search, () => "");
  return useMemo(() => {
    if (raw) {
      try {
        return JSON.parse(raw) as Kept;
      } catch {
        // Damaged storage: show the sample call.
      }
    }
    const kind: CallKind = search.includes("call=one") ? "one" : "group";
    const people = kind === "one" ? (["kabir"] as PersonId[]) : ALL;
    const call = makeCall(kind, people);
    return { kind, people, heard: call.lines.map((l) => l.n), marks: [], wait: 0, length: call.length };
  }, [raw, search]);
}

export function CallNotes() {
  const kept = useKept();
  // A new call starts with fresh ticks and edits.
  return <Notes key={`${kept.kind}${kept.people}${kept.heard.length}`} kept={kept} />;
}

function Notes({ kept }: { kept: Kept }) {
  const call = useMemo(() => makeCall(kept.kind, kept.people, kept.joined), [kept]);
  const lines = call.lines.filter((l) => kept.heard.includes(l.n));
  const notes = call.notes.filter((n) => kept.heard.includes(n.line));
  const [text, setText] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string[]>([]);
  const [sum, setSum] = useState(() => notes.flatMap((n) => n.sum ?? []).join(" "));
  const [playing, setPlaying] = useState<number | null>(null);
  const [gone, setGone] = useState(false);
  const [asking, setAsking] = useState(false);
  const voice = useTextToSpeech({ lang: "en-IN" });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const list = useRef<HTMLOListElement>(null);
  const { cancel } = voice;
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      cancel();
    },
    [cancel],
  );

  const time = (n: number) => (call.lines.find((l) => l.n === n)?.at ?? 0) + kept.wait;
  const words = (id: string, own: string) => text[id] ?? own;
  const stop = () => {
    clearTimeout(timer.current);
    voice.cancel();
    setPlaying(null);
  };
  const play = (n: number) => {
    clearTimeout(timer.current);
    voice.cancel();
    const i = lines.findIndex((l) => l.n === n);
    const l = lines[i];
    if (!l) return setPlaying(null);
    setPlaying(n);
    const row = list.current?.querySelector<HTMLElement>(`[data-line="${n}"]`);
    const box = list.current;
    if (row && box) box.scrollTo({ top: row.offsetTop - box.clientHeight / 3, behavior: "smooth" });
    const next = () => (lines[i + 1] ? play(lines[i + 1].n) : setPlaying(null));
    if (voice.supported && voice.voices.length) voice.speak(l.text, { onEnd: next });
    else timer.current = setTimeout(next, (l.end - l.at) * 1000);
  };

  const file = () =>
    [
      `# ${call.title}`,
      `With ${call.people.map((p) => who(p).name).join(", ")}. ${formatClock(kept.length)} minutes.`,
      ...(sum ? ["## In short", sum] : []),
      ...GROUPS.flatMap((g) => {
        const some = notes.filter((n) => n.kind === g.kind);
        return some.length ? [`## ${g.title}`, some.map((n) => `- ${g.kind === "task" ? `[${done.includes(n.id) ? "x" : " "}] ` : ""}${words(n.id, n.text)}${n.owner ? ` (${ownerName(n)}${n.due ? `, ${dueText(n)}` : ""})` : ""}`).join("\n")] : [];
      }),
      "## What was said",
      lines.map((l) => `${formatClock(l.at + kept.wait)} ${l.who === "you" ? "You" : who(l.who).first}: ${l.text}`).join("\n"),
    ].join("\n\n");
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([file()], { type: "text/markdown" }));
    a.download = `${call.title}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("Notes downloaded");
  };

  return (
    <div className="cs">
      <SkipLink />
      <header className="cs-top">
        <Button variant="ghost" icon="chevron-left" href="../calls/">
          Calls
        </Button>
        <strong />
        <ThemeToggle />
      </header>
      {gone ? (
        <main id="content" tabIndex={-1} className="cl-over">
          <LekhaFace size={120} look="pointer" />
          <h1>The recording and notes are deleted</h1>
          <p>Nothing from this call is kept.</p>
          <div>
            <Button variant="primary" size="lg" href="../calls/">
              Back to calls
            </Button>
          </div>
        </main>
      ) : (
        <main id="content" tabIndex={-1} className="cn">
          <header className="cn-head">
            <div>
              <h1>{call.title}</h1>
              <p>
                <span className="cs-faces">
                  {(["you", ...call.people] as PersonId[]).map((p) => (
                    <Face key={p} id={p} size={30} />
                  ))}
                </span>
                You{call.people.length === 1 ? ` and ${who(call.people[0]).name}` : `, ${call.people.map((p) => who(p).first).join(", ")}`}
              </p>
            </div>
            <div className="cn-head__do">
              <CopyButton value={file()} label="Copy notes" />
              <Button icon="download" onClick={download}>
                Download
              </Button>
              <Button variant="ghost" size="icon" icon="trash" aria-label="Delete recording and notes" onClick={() => setAsking(true)} />
            </div>
          </header>

          <div className="cn-body">
            <div className="cn-notes">
              <section className="cn-sum" aria-labelledby="sum-h">
                <LekhaFace size={64} className="cn-sum__face" />
                <h2 id="sum-h">In short</h2>
                <InlineEdit label="summary" multiline value={sum} onConfirm={(v) => setSum(v)} placeholder="Nothing to sum up yet. Add a line yourself" />
                <p>Written by Lekha. She can mishear, so check before you share. Press any text to change it.</p>
              </section>
              {GROUPS.map((g) => {
                const some = notes.filter((n) => n.kind === g.kind);
                if (!some.length) return null;
                return (
                  <section key={g.kind} className="cn-group" data-kind={g.kind} aria-labelledby={`${g.kind}-h`}>
                    <h2 id={`${g.kind}-h`}>
                      {g.title} <span>{g.kind === "task" ? `${done.length} of ${some.length} done` : some.length}</span>
                    </h2>
                    <ul>
                      {some.map((n) => (
                        <li key={n.id} data-done={done.includes(n.id) || undefined}>
                          {g.kind === "task" ? (
                            <Checkbox aria-label={`Done: ${words(n.id, n.text)}`} checked={done.includes(n.id)} onChange={(e) => setDone((all) => (e.target.checked ? [...all, n.id] : all.filter((x) => x !== n.id)))} />
                          ) : (
                            <span className="cl-note__mark" data-kind={n.kind}>
                              <NoteMark kind={n.kind} />
                            </span>
                          )}
                          <div>
                            <InlineEdit label={g.title.toLowerCase()} value={words(n.id, n.text)} validate={(v) => (v.trim() ? undefined : "Write something, or press Escape")} onConfirm={(v) => setText((all) => ({ ...all, [n.id]: v }))} />
                            {n.owner && (
                              <p>
                                <Face id={n.owner} size={22} />
                                {ownerName(n)}
                                {n.due && <span>{dueText(n)}</span>}
                              </p>
                            )}
                          </div>
                          <button type="button" className="cn-time" onClick={() => play(n.line)} aria-label={`Play from ${formatClock(time(n.line))}`}>
                            <Icon name="play" />
                            {formatClock(time(n.line))}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>

            <section className="cn-said" aria-labelledby="said-h">
              <header>
                <h2 id="said-h">What was said</h2>
                <Button size="sm" icon={playing === null ? "play" : "stop"} onClick={() => (playing === null ? play(lines[0].n) : stop())}>
                  {playing === null ? "Play" : "Stop"}
                </Button>
              </header>
              <ol ref={list} tabIndex={0} aria-label="Transcript">
                {lines.map((l) => {
                  const note = notes.find((n) => n.line === l.n);
                  return (
                    <li key={l.n} data-line={l.n} data-now={playing === l.n || undefined} aria-current={playing === l.n || undefined}>
                      <Face id={l.who} size={30} />
                      <div>
                        <p>
                          <strong>{l.who === "you" ? "You" : who(l.who).first}</strong>
                          <button type="button" className="cn-time" onClick={() => play(l.n)} aria-label={`Play from ${formatClock(l.at + kept.wait)}`}>
                            {formatClock(l.at + kept.wait)}
                          </button>
                          {kept.marks.includes(l.n) && (
                            <span className="cn-marked">
                              <Icon name={bookmark} />
                              Marked by you
                            </span>
                          )}
                        </p>
                        <p>{note ? <mark>{l.text}</mark> : l.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <p className="cs-small">In this example your device reads the lines aloud. In your own app this plays the recording.</p>
            </section>
          </div>
        </main>
      )}
      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent title="Delete this recording and its notes?" description="They are removed for everyone on the call. This can’t be undone.">
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
            <Button
              variant="danger"
              onClick={() => {
                stop();
                forget();
                setAsking(false);
                setGone(true);
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Toaster />
    </div>
  );
}
