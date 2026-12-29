"use client";

// Asking people in by email, before a call and during it. This site has no server, so it can't send mail:
// it writes the invitation, and your own mail app sends it.
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button, CopyButton, Dialog, DialogContent, Icon, Input, Label } from "@amanthakur/neev";
import { Face, MOST, OTHERS, idOf, isGuest, names, who, type PersonId } from "./people";
import type { CallRun } from "./use-call";

const looksRight = (s: string) => s.length < 255 && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(s);
/** Takes one address or many, also as they come out of a mail app: Ravi Kumar <ravi@example.com>, … */
const split = (text: string) => {
  const inBrackets = [...text.matchAll(/<([^<>]+)>/g)].map((m) => m[1]);
  const rest = inBrackets.length ? text.split(/[,;]/).filter((x) => !x.includes("<")) : [text];
  return [...new Set([...inBrackets, ...rest.join(" ").split(/[\s,;]+/)].map((x) => x.trim().toLowerCase()).filter(Boolean))];
};

export function InviteForm({ taken, here, onInvite }: { taken: PersonId[]; /** How somebody who is already in is described. */ here: string; onInvite: (ids: PersonId[]) => void }) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const field = useRef<HTMLInputElement>(null);
  const id = useId();
  const full = taken.length >= MOST;
  useEffect(() => field.current?.focus(), []);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const good: PersonId[] = [];
    const left: string[] = [];
    let problem: string | undefined;
    const keep = (email: string, why: string) => {
      left.push(email);
      problem ??= why;
    };
    for (const email of split(text)) {
      const person = idOf(email);
      if (!looksRight(email)) keep(email, `Check “${email}”. An address looks like name@example.com.`);
      else if (person === "you") keep(email, "That is your own address. You are already in.");
      else if (taken.includes(person)) keep(email, `${isGuest(person) ? email : who(person).first} is already ${here}.`);
      else if (taken.length + good.length >= MOST) keep(email, `A call holds ${MOST + 1} people, so not everyone fits.`);
      else good.push(person);
    }
    if (!good.length && !left.length) problem = "Type an email address first.";
    if (good.length) onInvite(good);
    // What didn't work stays in the field, ready to be put right.
    setText(left.join(", "));
    setError(problem);
    field.current?.focus();
  };

  return (
    <form className="ci-form" onSubmit={send} noValidate>
      <Label htmlFor={id}>Invite by email</Label>
      <div>
        <Input
          ref={field}
          id={id}
          size="lg"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="name@example.com"
          value={text}
          aria-invalid={!!error || undefined}
          aria-describedby={`${id}-help`}
          onChange={(e) => {
            setText(e.target.value);
            setError(undefined);
          }}
          onPaste={(e) => {
            // A field of one line would glue a pasted list together.
            const pasted = e.clipboardData.getData("text");
            if (!/[\r\n]/.test(pasted)) return;
            e.preventDefault();
            setText(`${text}${text && " "}${pasted.trim().split(/[\r\n]+/).join(", ")}`);
          }}
        />
        <Button type="submit" size="lg" disabled={full}>
          Invite
        </Button>
      </div>
      <p id={`${id}-help`} role="status" data-error={!!error || undefined}>
        {error ?? (full ? `This call is full. It holds ${MOST + 1} people.` : "For more than one, put a comma between them.")}
      </p>
    </form>
  );
}

const callLink = (people: PersonId[]) => {
  const known = people.filter((p) => !isGuest(p));
  return `${new URL("../group-call/", window.location.href.split(/[?#]/)[0]).href}${known.length > 1 ? `?with=${known.join(",")}` : ""}`;
};

/** The invitation itself, ready in your own mail app. */
export function SendInvite({ to, people }: { to: PersonId[]; people: PersonId[] }) {
  const subject = "Join my call on Neev Calls";
  const body = `Hello,\n\nplease join my call. Open this link in your browser:\n${callLink(people)}\n\nSee you there!`;
  const mail = `mailto:${to.map((id) => encodeURIComponent(who(id).email).replace("%40", "@")).join(",")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return (
    <div className="ci-send">
      <p>
        <strong>Now send it to {names(to)}.</strong> This page can’t send email itself. Your mail app opens with everything written.
      </p>
      <Button icon="mail" href={mail}>
        Open email
      </Button>
    </div>
  );
}

function Adding({ run }: { run: CallRun }) {
  const { call, waiting, add, cancel, first } = run;
  const [invited, setInvited] = useState<PersonId[]>([]);
  const taken = [...call.people, ...waiting.map((w) => w.id)];
  const rows = [...OTHERS, ...taken.filter(isGuest)].filter((id) => !first.includes(id));
  const toMail = invited.filter((id) => taken.includes(id));
  return (
    <div className="ci-add">
      {rows.length > 0 && (
        <ul aria-label="People you can add">
          {rows.map((id) => {
            const on = call.people.includes(id);
            const coming = !on && taken.includes(id);
            const { name, role, email } = who(id);
            return (
              <li key={id}>
                <Face id={id} size={44} />
                <div>
                  <strong>{name}</strong>
                  <span>{coming ? (isGuest(id) ? "Invited, not here yet" : "Calling") : isGuest(id) ? email : role}</span>
                </div>
                {on ? (
                  <span className="ci-on">
                    <Icon name="check" />
                    On the call
                  </span>
                ) : coming ? (
                  <Button aria-label={`Cancel ${name}`} onClick={() => cancel(id)}>
                    Cancel
                  </Button>
                ) : (
                  <Button variant="primary" aria-label={`Add ${name}`} disabled={taken.length >= MOST} onClick={() => add([id])}>
                    Add
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <InviteForm
        taken={taken}
        here="on this call or on the way"
        onInvite={(ids) => {
          add(ids);
          setInvited((old) => [...old, ...ids.filter(isGuest)]);
        }}
      />
      {toMail.length > 0 && <SendInvite to={toMail} people={taken} />}
      <div className="ci-foot">
        <CopyButton value={callLink(taken)} label="Copy call link" />
        <p>In this example, people you add join by themselves.</p>
      </div>
    </div>
  );
}

/** Adding somebody while the call goes on. */
export function AddPeople({ open, onOpenChange, run }: { open: boolean; onOpenChange: (open: boolean) => void; run: CallRun }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Add people">
        <Adding run={run} />
      </DialogContent>
    </Dialog>
  );
}
