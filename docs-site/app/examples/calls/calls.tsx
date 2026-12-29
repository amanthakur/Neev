"use client";

// Before a call: see yourself, choose who to talk to, or join what is on today.
import { useEffect, useRef, useState } from "react";
import { Avatar, Button, Icon, NeevIcon, SkipLink, ThemeToggle } from "@amanthakur/neev";
import { video, videoOff } from "@amanthakur/neev/icons";
import { InviteForm, SendInvite } from "../_calls/invite";
import { Face, OTHERS, Portrait, glowOf, isGuest, who, type PersonId } from "../_calls/people";
import { forget } from "../_calls/scripts";
import { Video } from "../_calls/stage";
import { bring, bringInvited, useMyself } from "../_calls/use-call";
import "../_calls/calls.css";
import type { CSSProperties } from "react";

const TODAY: { time: string; title: string; people: PersonId[]; now?: boolean }[] = [
  { time: "4:00 pm", title: "Opening the reading room", people: ["sunita", "kabir", "asha", "dev", "farah"], now: true },
  { time: "5:30 pm", title: "New boxes for the lamps", people: ["kabir"] },
];

export function Calls() {
  const me = useMyself();
  const [picked, setPicked] = useState<PersonId[]>([]);
  const toggle = (id: PersonId) => setPicked((all) => (all.includes(id) ? all.filter((x) => x !== id) : [...all, id]));
  const [guests, setGuests] = useState<PersonId[]>([]);
  const [inviting, setInviting] = useState(false);
  const inviteButton = useRef<HTMLButtonElement>(null);
  const form = useRef<HTMLDivElement>(null);
  const all = [...picked, ...guests];
  // A new window can push the field off the screen while you are still typing addresses.
  useEffect(() => {
    form.current?.scrollIntoView({ block: "nearest" });
  }, [inviting, guests.length]);
  const invite = (ids: PersonId[]) => {
    setPicked((old) => [...old, ...ids.filter((id) => !isGuest(id))]);
    setGuests((old) => [...old, ...ids.filter(isGuest)]);
  };
  const start = (people: PersonId[], invited: PersonId[] = []) => {
    bringInvited(invited);
    bring({ mic: me.micOn, camera: me.camera.on });
    me.off();
    const query = [people.length && `with=${people.join(",")}`, invited.length && "invited"].filter(Boolean).join("&");
    window.location.assign(`../${people.length + invited.length === 1 ? "one-to-one-call" : "group-call"}/?${query}`);
  };
  const label = all.length === 0 ? "Choose who to call" : all.length === 1 ? `Call ${who(all[0]).first}` : `Call ${all.length} people`;
  const problem = me.mic.error ?? me.camera.error;

  return (
    <div className="cs">
      <SkipLink />
      <header className="cs-top">
        <NeevIcon size={32} />
        <strong>Neev Calls</strong>
        <ThemeToggle />
        <a href="../account/" aria-label="MI, Meera Iyer, your account">
          <Avatar name="Meera Iyer" decorative />
        </a>
      </header>
      <main id="content" tabIndex={-1} className="cs-main">
        <section className="cs-pick" aria-labelledby="pick-h">
          <h1 id="pick-h">Who do you want to talk to?</h1>
          <p>Light one window for a private call, or several for a group.</p>
          <ul className="cs-house">
            {OTHERS.map((id) => (
              <li key={id}>
                <label className="cs-door" style={{ "--glow": glowOf(id) } as CSSProperties}>
                  <input type="checkbox" checked={picked.includes(id)} onChange={() => toggle(id)} />
                  <span className="cs-door__pane">
                    <Portrait id={id} />
                    <span className="cs-door__check">
                      <Icon name="check" />
                    </span>
                  </span>
                  <strong>{who(id).first}</strong>
                  <span>{who(id).role}</span>
                </label>
              </li>
            ))}
            {guests.map((id) => (
              <li key={id} className="cs-guest" style={{ "--glow": glowOf(id) } as CSSProperties}>
                <span className="cs-door__pane">
                  <Portrait id={id} />
                  <button
                    type="button"
                    aria-label={`Remove ${who(id).email}`}
                    onClick={() => {
                      setGuests((old) => old.filter((x) => x !== id));
                      inviteButton.current?.focus();
                    }}
                  >
                    <Icon name="close" />
                  </button>
                </span>
                <strong>{who(id).name}</strong>
                <span title={who(id).email}>{who(id).email}</span>
              </li>
            ))}
            <li>
              <button ref={inviteButton} type="button" className="cs-door cs-new" aria-expanded={inviting} onClick={() => setInviting(!inviting)}>
                <span className="cs-door__pane">
                  <Icon name="plus" />
                </span>
                <strong>Invite someone</strong>
                <span>By email</span>
              </button>
            </li>
          </ul>
          {inviting && (
            <div ref={form} className="cs-invite">
              <InviteForm taken={all} here="chosen" onInvite={invite} />
              {guests.length > 0 && <SendInvite to={guests} people={picked} />}
            </div>
          )}
        </section>

        <section className="cs-me" aria-labelledby="me-h">
          <h2 id="me-h" className="nv-sr-only">
            You, before the call
          </h2>
          <div className="cs-me__pane">{me.camera.stream ? <Video stream={me.camera.stream} mirror label="Your camera" /> : <Portrait id="you" />}</div>
          <div className="cs-me__side">
            <p className="cs-me__say">{me.camera.on ? "You look ready." : "This is how others see you while your camera is off."}</p>
            <div className="cs-me__tools">
              <Button icon={me.micOn ? "mic" : "mic-off"} aria-pressed={me.micOn} onClick={me.toggleMic}>
                Microphone {me.micOn ? "on" : "off"}
              </Button>
              <Button icon={me.camera.on ? video : videoOff} aria-pressed={me.camera.on} loading={me.camera.asking} onClick={me.camera.toggle}>
                Camera {me.camera.on ? "on" : "off"}
              </Button>
            </div>
            {problem && (
              <p className="cs-me__problem" role="alert">
                {problem}
              </p>
            )}
            <Button className="cs-call" data-ready={all.length > 0 || undefined} variant="primary" size="lg" icon="phone" disabled={!all.length} onClick={() => start(picked, guests)}>
              {label}
            </Button>
          </div>
        </section>

        <div className="cs-lists">
          <section aria-labelledby="today-h">
            <h2 id="today-h">Today</h2>
            <ul>
              {TODAY.map((c) => (
                <li key={c.title}>
                  <time>{c.time}</time>
                  <div>
                    <strong>{c.title}</strong>
                    <span>{c.people.length === 1 ? `With ${who(c.people[0]).name}` : `${c.people.length + 1} people`}</span>
                  </div>
                  <span className="cs-faces">
                    {c.people.slice(0, 3).map((p) => (
                      <Face key={p} id={p} size={30} />
                    ))}
                  </span>
                  <Button size="sm" variant={c.now ? "primary" : "secondary"} aria-label={`Join ${c.title}`} onClick={() => start(c.people)}>
                    Join
                  </Button>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="past-h">
            <h2 id="past-h">Notes from Lekha</h2>
            <ul>
              {[
                { href: "../call-notes/?call=group", title: "Opening the reading room", text: "3 decisions, 4 tasks, 1 open question", when: "Sat" },
                { href: "../call-notes/?call=one", title: "New boxes for the lamps", text: "2 decisions, 3 tasks, 1 open question", when: "Thu" },
              ].map((n) => (
                <li key={n.href}>
                  <time>{n.when}</time>
                  <div>
                    <a href={n.href} onClick={forget}>
                      {n.title}
                    </a>
                    <span>{n.text}</span>
                  </div>
                  <Icon name="chevron-right" />
                </li>
              ))}
            </ul>
          </section>
        </div>
        <p className="cs-small">Your camera, microphone and screen stay in this browser. The people are AI-made photos, and what they say is made up. People you invite join by themselves, to show how it looks. For real calls, connect your own call service.</p>
      </main>
    </div>
  );
}
