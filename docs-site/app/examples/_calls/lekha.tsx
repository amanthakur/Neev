"use client";

// Lekha, the agent who takes the notes. She asks before she records, everyone can see that she does,
// and she answers only from what she heard.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Icon, Input, NeevCharacter, formatClock, type NeevCharacterProps } from "@amanthakur/neev";
import { bookmark } from "@amanthakur/neev/icons";
import { names, who } from "./people";
import { KIND_NAME, askLekha, dueText, ownerName, type Note } from "./scripts";
import type { CallRun } from "./use-call";

export function LekhaFace(props: Omit<NeevCharacterProps, "kind" | "color">) {
  return <NeevCharacter kind="stepped" color="#ffb59e" {...props} />;
}

export const NoteMark = ({ kind }: { kind: Note["kind"] }) => <Icon name={kind === "decision" ? "check" : kind === "task" ? "user" : "help"} />;

function NoteCard({ note, at }: { note: Note; at: number }) {
  return (
    <li className="cl-note" data-kind={note.kind}>
      <span className="cl-note__mark">
        <NoteMark kind={note.kind} />
      </span>
      <div>
        <p className="cl-note__kind">
          {KIND_NAME[note.kind]}
          <time>{formatClock(at)}</time>
        </p>
        <p className="cl-note__text">{note.text}</p>
        {note.owner && (
          <p className="cl-note__who">
            {ownerName(note)}
            {note.due ? `, ${dueText(note)}` : ""}
          </p>
        )}
      </div>
    </li>
  );
}

const QUICK = ["What did I miss?", "Who does what?", "What is still open?"];

export function Lekha({ run }: { run: CallRun }) {
  const { rec, call, notes, marks } = run;
  const [talk, setTalk] = useState<{ q: string; a: string }[]>([]);
  const [draft, setDraft] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const size = notes.length + marks.length + talk.length;
  useEffect(() => {
    const box = end.current?.parentElement;
    if (size && box) box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [size]);
  const ask = (q: string) => q.trim() && setTalk((all) => [...all, { q: q.trim(), a: askLekha(q, notes, run.heard.length > 0, call.people) }]);
  const send = (e: FormEvent) => {
    e.preventDefault();
    ask(draft);
    setDraft("");
  };
  const at = (n: number) => (call.lines.find((l) => l.n === n)?.at ?? 0) + run.wait;
  const others = run.late || call.people.length === 1 ? names(rec === "agreeing" ? run.asked : call.people) : "everyone";
  const live = rec === "on" || rec === "paused";
  const writing = rec === "on" && !!run.speaker;

  return (
    <div className="cl-lekha">
      <div className="cl-lekha__head">
        <LekhaFace size={44} state={writing ? "thinking" : "idle"} look={writing ? "down" : "ahead"} />
        <div>
          <h2>Lekha</h2>
          <p role="status">{rec === "on" ? "Recording and taking notes" : rec === "paused" ? "Paused. Not listening" : rec === "agreeing" ? `Asking ${others}` : rec === "off" ? "Not recording" : "Waiting for your answer"}</p>
        </div>
        {live && (
          <Button size="sm" icon={rec === "on" ? "pause" : "play"} onClick={() => run.record(rec === "on" ? "paused" : "on")}>
            {rec === "on" ? "Pause" : "Go on"}
          </Button>
        )}
      </div>

      {/* The list can scroll, so keyboard users must be able to reach it. */}
      <div className="cl-lekha__list" tabIndex={0} role="region" aria-label="Notes so far">
        {rec === "asking" && (
          <div className="cl-ask">
            <h3>May I take notes?</h3>
            <p>I record what is said and write down decisions, tasks and open questions. Everyone sees that I do, and you can stop me at any time.</p>
            <div>
              <Button variant="primary" onClick={() => run.record("agreeing")}>
                Start recording
              </Button>
              <Button onClick={() => run.record("off")}>Not on this call</Button>
            </div>
          </div>
        )}
        {rec === "agreeing" && (
          <div className="cl-ask">
            <h3>Asking {others}</h3>
            <p>
              {run.late ? `${others} joined. I stopped recording and go on when ${run.asked.length === 1 ? "they say yes" : "everyone says yes"}.` : `${run.agreed} of ${run.asked.length} said yes. Recording starts when all agree.`}
            </p>
            <ul>
              {run.asked.map((p, i) => (
                <li key={p} data-yes={i < run.agreed || undefined}>
                  {i < run.agreed && <Icon name="check" />}
                  {who(p).first}
                  <span className="nv-sr-only">{i < run.agreed ? " said yes" : " hasn’t answered"}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {rec === "off" && (
          <div className="cl-ask">
            <h3>I’m not listening</h3>
            <p>{run.heard.length ? "I stopped. What I wrote so far is kept." : "Nothing is kept from this call."} You can ask me to start whenever you like.</p>
            <div>
              <Button onClick={() => run.record("agreeing")}>Start recording</Button>
            </div>
          </div>
        )}
        {live && notes.length + marks.length === 0 && <p className="cl-lekha__quiet">I’m listening. The first decision or task appears here.</p>}
        <ol aria-live="polite" aria-label="Notes">
          {[...notes.map((n) => ({ line: n.line, note: n })), ...marks.map((line) => ({ line, note: null }))]
            .sort((a, b) => a.line - b.line)
            .map(({ line, note }) =>
              note ? (
                <NoteCard key={note.id} note={note} at={at(line)} />
              ) : (
                <li key={`m${line}`} className="cl-note" data-kind="mark">
                  <span className="cl-note__mark">
                    <Icon name={bookmark} />
                  </span>
                  <div>
                    <p className="cl-note__kind">
                      You marked this
                      <time>{formatClock(at(line))}</time>
                    </p>
                    <p className="cl-note__text">“{call.lines.find((l) => l.n === line)?.text}”</p>
                  </div>
                </li>
              ),
            )}
        </ol>
        <div className="cl-talk" role="log" aria-label="Your questions to Lekha">
          {talk.map((x, i) => (
            <div key={i}>
              <p className="cl-talk__q">{x.q}</p>
              <p className="cl-talk__a">{x.a}</p>
            </div>
          ))}
        </div>
        <div ref={end} />
      </div>

      <div className="cl-lekha__foot">
        {live && (
          <div className="cl-quick">
            {rec === "on" && (
              <button type="button" onClick={run.mark} disabled={!run.last}>
                <Icon name={bookmark} />
                Mark this moment
              </button>
            )}
            {QUICK.map((q) => (
              <button key={q} type="button" onClick={() => ask(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
        <form onSubmit={send}>
          <Input aria-label="Ask Lekha" placeholder="Ask Lekha about this call" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <Button type="submit" icon="arrow-up" aria-label="Send" disabled={!draft.trim()} />
        </form>
      </div>
    </div>
  );
}
