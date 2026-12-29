"use client";

// The call itself. One person or many, the room is the same: windows, one bar, and Lekha beside it.
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Button, Drawer, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, Icon, SegmentedControl, SkipLink, Tooltip, formatClock, type IconSource } from "@amanthakur/neev";
import { monitor, phoneOutgoing, pictureInPicture, presentation, subtitles, userPlus, video, videoOff } from "@amanthakur/neev/icons";
import { Lekha, LekhaFace } from "./lekha";
import { AddPeople } from "./invite";
import { isGuest, names, who, type PersonId } from "./people";
import { keep, type CallKind } from "./scripts";
import { Screen, Window, useRearrange } from "./stage";
import { useCallRun, useGuests, useMyself, type Guests, type Myself } from "./use-call";
import "./calls.css";

function Tool({ label, icon, on, tone, onClick, disabled, children }: { label: string; icon?: IconSource; on?: boolean; tone?: "off" | "live"; onClick: () => void; disabled?: boolean; children?: ReactNode }) {
  return (
    <Tooltip content={label} describes={false}>
      <button type="button" className="cl-tool" aria-label={label} aria-pressed={on} data-tone={tone} onClick={onClick} disabled={disabled}>
        {children ?? <Icon name={icon!} />}
      </button>
    </Tooltip>
  );
}

const CORNERS = ["bottom right", "bottom left", "top left", "top right"] as const;

/** Your own small window. Drag it to a corner, or press its button. */
function Corner({ me, speaking, corner, setCorner }: { me: Myself; speaking: boolean; corner: number; setCorner: (n: number) => void }) {
  const from = useRef<{ x: number; y: number } | null>(null);
  const el = useRef<HTMLDivElement>(null);
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    from.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (from.current && el.current) el.current.style.translate = `${e.clientX - from.current.x}px ${e.clientY - from.current.y}px`;
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const room = el.current?.parentElement?.getBoundingClientRect();
    if (!from.current || !el.current || !room) return;
    const box = el.current.getBoundingClientRect();
    const moved = Math.hypot(e.clientX - from.current.x, e.clientY - from.current.y) > 6;
    from.current = null;
    el.current.style.translate = "";
    if (!moved) return;
    const right = box.left + box.width / 2 > room.left + room.width / 2;
    const bottom = box.top + box.height / 2 > room.top + room.height / 2;
    setCorner(bottom ? (right ? 0 : 1) : right ? 3 : 2);
  };
  return (
    <div ref={el} className="cl-corner" data-corner={CORNERS[corner]} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <Window id="you" speaking={speaking} camera={me.camera.stream} micOff={!me.micOn}>
        <button type="button" className="cl-corner__move" aria-label={`Move your window to the ${CORNERS[(corner + 1) % 4]}`} onClick={() => setCorner((corner + 1) % 4)}>
          <Icon name={pictureInPicture} />
        </button>
      </Window>
    </div>
  );
}

function Over({ kind, notes, tasks, onAgain, them }: { kind: CallKind; notes: number; tasks: number; onAgain: () => void; them: string }) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus(), []);
  return (
    <main id="content" tabIndex={-1} className="cl-over">
      <LekhaFace size={132} mood={notes ? "happy" : "calm"} look="pointer" />
      <h1 ref={head} tabIndex={-1}>
        {notes ? "Your notes are ready" : "You left the call"}
      </h1>
      <p>
        {notes
          ? `I wrote down ${notes} ${notes === 1 ? "thing" : "things"} that ${notes === 1 ? "matters" : "matter"}${tasks ? `, and ${tasks} of them ${tasks === 1 ? "is a task" : "are tasks"}` : ""}.`
          : "This call had no notes, so nothing was kept."}
      </p>
      <div>
        {notes > 0 && (
          <Button variant="primary" size="lg" href="../call-notes/">
            Open the notes
          </Button>
        )}
        <Button size="lg" onClick={onAgain}>
          {kind === "one" ? `Call ${them} again` : "Join again"}
        </Button>
        <Button size="lg" variant="ghost" href="../calls/">
          Back to calls
        </Button>
      </div>
    </main>
  );
}

export function CallRoom({ kind }: { kind: CallKind }) {
  const guests = useGuests(kind);
  const me = useMyself();
  // Who is coming is known only in the browser, so the call starts over once that is read.
  return <Room key={[...guests.people, ...guests.coming].join()} kind={kind} guests={guests} me={me} />;
}

function Room({ kind, guests, me }: { kind: CallKind; guests: Guests; me: Myself }) {
  const run = useCallRun(kind, guests);
  const [captions, setCaptions] = useState(true);
  const [panel, setPanel] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [adding, setAdding] = useState(false);
  const [corner, setCorner] = useState(0);
  const [view, setView] = useState("all");
  const people = run.call.people;
  const waiting = run.waiting.map((w) => w.id);
  const them = people[0] ?? "you";
  // A call for two becomes a group as soon as somebody else is asked in.
  const solo = kind === "one" && people.length + waiting.length === 1;

  // Your own screen comes before anybody else's.
  const share = me.share.share ?? (run.showing ? { by: run.showing, stream: null } : null);
  const [front, setFront] = useState<PersonId>(them);
  if (run.speaker && run.speaker !== "you" && run.speaker !== front) setFront(run.speaker);
  const big = solo ? them : view === "speaker" ? front : null;
  // Beside a shared screen both of you sit in the row, so your window never covers the other person.
  const everyone: PersonId[] = solo && !share ? [them] : [...people, ...waiting, "you"];
  const layout = share ? "screen" : big && !solo ? "speaker" : "all";
  const beside = everyone.length - (layout === "speaker" ? 1 : 0);
  const stage = useRearrange(`${layout}${big}${share?.by}${panel}${everyone}`);

  const leave = () => {
    me.off();
    if (run.heard.length) keep({ kind, people: run.first, joined: run.joined, heard: run.heard, marks: run.marks, wait: run.wait, length: run.time });
    run.leave();
  };
  if (run.over)
    return (
      <div className="cl dark" data-theme="dark">
        <Over kind={kind} them={who(them).first} notes={run.notes.length + run.marks.length} tasks={run.notes.filter((n) => n.kind === "task").length} onAgain={run.again} />
      </div>
    );

  const live = run.rec === "on";
  const problem = me.mic.error ?? me.camera.error ?? me.share.error;
  const openLekha = () => (window.matchMedia("(min-width: 1100px)").matches ? setPanel(!panel) : setSheet(true));

  return (
    <div className="cl dark" data-theme="dark">
      <SkipLink />
      <div className="cl-room" data-panel={panel || undefined}>
        <header className="cl-top">
          <div>
            <h1>{run.call.title}</h1>
            <p>
              <span>{run.ringing ? `${isGuest(them) ? "Waiting for" : "Calling"} ${who(them).first}` : formatClock(run.time)}</span>
              {solo ? <span>{who(them).name}</span> : <span>{people.length ? `${people.length + 1} people and Lekha` : "You and Lekha"}</span>}
            </p>
          </div>
          {(live || run.late || run.rec === "paused") && (
            <p className="cl-rec" data-paused={!live || undefined}>
              {live ? "Recording" : "Recording paused"}
            </p>
          )}
          {!solo && (
            <SegmentedControl
              className="cl-view"
              label="View"
              value={view}
              onValueChange={setView}
              options={[
                { value: "all", label: "Everyone" },
                { value: "speaker", label: "Speaker" },
              ]}
            />
          )}
        </header>

        <main id="content" tabIndex={-1} className="cl-main">
          <div className="cl-house">
          <div ref={stage} className="cl-stage" data-layout={layout} data-count={everyone.length} data-many={beside > 5 || undefined} style={{ "--n": beside, "--half": Math.ceil(beside / 2) } as CSSProperties}>
            {share && <Screen share={share} onStop={me.share.stop} />}
            {everyone.map((id) => (
              <Window key={id} id={id} big={big === id && !share} speaking={run.speaker === id} camera={id === "you" ? me.camera.stream : null} micOff={id === "you" && !me.micOn} waiting={waiting.includes(id) || (run.ringing && id === them)} onStop={waiting.includes(id) ? () => run.cancel(id) : undefined} className={run.joined.some((j) => j.id === id) ? "cl-window--came" : undefined} />
            ))}
          </div>
          {solo && !run.ringing && !share && <Corner corner={corner} setCorner={setCorner} me={me} speaking={run.speaker === "you"} />}
          </div>
          {run.rec === "asking" && run.wait > 0 && (
            <div className="cl-caption cl-askbar" data-panel={panel || undefined}>
              <span>
                <strong>Lekha</strong>May I record and take notes?
              </span>
              <Button size="sm" variant="primary" onClick={() => run.record("agreeing")}>
                Yes
              </Button>
              <Button size="sm" onClick={() => run.record("off")}>
                No
              </Button>
            </div>
          )}
          {captions && (
            <p className="cl-caption" data-asking={(run.rec === "asking" && run.wait > 0) || undefined} data-panel={panel || undefined}>
              {!people.length ? (
                <span>Waiting for {names(waiting) || "somebody to join"}.</span>
              ) : run.ringing ? (
                <span>This example has no sound. People speak in captions.</span>
              ) : run.finished ? (
                <span>That was the example. Leave the call to see what Lekha kept.</span>
              ) : run.line ? (
                <>
                  <strong>{run.line.who === "you" ? "You" : who(run.line.who).first}</strong>
                  <span>{run.line.text}</span>
                </>
              ) : run.rec === "asking" && run.wait > 0 ? (
                <span>Lekha waits for your answer: may she take notes?</span>
              ) : null}
            </p>
          )}
        </main>

        <footer className="cl-bottom">
          {problem && (
            <p className="cl-problem" role="alert">
              {problem}
            </p>
          )}
          <div className="cl-bar" role="group" aria-label="Call controls">
            <Tool label={me.micOn ? "Turn off microphone" : "Turn on microphone"} icon={me.micOn ? "mic" : "mic-off"} tone={me.micOn ? undefined : "off"} onClick={me.toggleMic} />
            <Tool label={me.camera.on ? "Turn off camera" : "Turn on camera"} icon={me.camera.on ? video : videoOff} tone={me.camera.on ? undefined : "off"} onClick={me.camera.toggle} />
            {me.share.share ? (
              <Tool label="Stop sharing" icon={presentation} tone="live" onClick={me.share.stop} />
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger variant="ghost" className="cl-tool" aria-label="Share your screen" title="Share your screen">
                  <Icon name={presentation} />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="center">
                  <DropdownMenuItem icon={monitor} onSelect={me.share.screen} disabled={!me.share.canShare}>
                    {me.share.canShare ? "Your screen" : "Your screen (not on this device)"}
                  </DropdownMenuItem>
                  <DropdownMenuItem icon="chart" onSelect={me.share.sample}>
                    A sample page
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <Tool label="Add people" icon={userPlus} onClick={() => setAdding(true)} />
            <span className="cl-bar__roomy">
              <Tool label="Captions" icon={subtitles} on={captions} onClick={() => setCaptions(!captions)} />
            </span>
            <span className="cl-bar__lekha">
              <LekhaFace size={46} state={live && run.speaker ? "thinking" : "idle"} look={live && run.speaker ? "down" : "ahead"} className="cl-bar__face" />
              <button type="button" className="cl-tool cl-tool--lekha" onClick={openLekha} data-ask={run.rec === "asking" || undefined}>
                Lekha
                {run.notes.length > 0 && <span className="cl-bar__count">{run.notes.length}<span className="nv-sr-only"> notes</span></span>}
              </button>
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger variant="ghost" className="cl-tool" aria-label="More" title="More">
                <Icon name="more" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="end">
                <DropdownMenuItem icon={run.playing ? "pause" : "play"} onSelect={() => run.setPlaying(!run.playing)}>
                  {run.playing ? "Pause this example" : "Go on with the example"}
                </DropdownMenuItem>
                {/* On narrow phones the bar has no room for this one. */}
                <DropdownMenuItem className="cl-more__captions" icon={subtitles} onSelect={() => setCaptions(!captions)}>
                  {captions ? "Hide captions" : "Show captions"}
                </DropdownMenuItem>
                {!solo && (
                  <DropdownMenuItem icon="users" onSelect={() => setView(view === "all" ? "speaker" : "all")}>
                    {view === "all" ? "Show the speaker large" : "Show everyone"}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem icon="refresh" onSelect={run.again}>
                  Start again
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem icon={phoneOutgoing} onSelect={() => window.location.assign("../calls/")}>
                  Call somebody else
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <button type="button" className="cl-tool cl-tool--leave" onClick={leave}>
              <Icon name="phone-off" />
              Leave
            </button>
          </div>
        </footer>

        {panel && (
          <aside className="cl-side" aria-label="Lekha’s notes">
            <Lekha run={run} />
          </aside>
        )}
      </div>
      <p className="nv-sr-only" role="status">
        {run.joined.length > 0 && `${who(run.joined[run.joined.length - 1].id).name} joined the call`}
      </p>
      <AddPeople open={adding} onOpenChange={setAdding} run={run} />
      <Drawer open={sheet} onOpenChange={setSheet} side="bottom" size="lg" title="Notes" className="cl-sheet">
        {sheet && <Lekha run={run} />}
      </Drawer>
    </div>
  );
}
