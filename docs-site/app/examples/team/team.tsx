"use client";

// Example team page. People and activity are made up.
import { useState } from "react";
import {
  NeevCharacter,
  Avatar,
  Button,
  ChipGroup,
  CloseButton,
  EmptyState,
  Label,
  Lozenge,
  RelativeTime,
  SearchField,
  SectionHeader,
  Select,
  Table,
  TokenInput,
  toast,
  useConfirm,
} from "@amanthakur/neev";
import { AppShell } from "../_shell/app-shell";
import "./team.css";

type Role = "Owner" | "Admin" | "Member" | "Viewer";
type Person = { id: string; name: string; email: string; role: Role; lastActive: number; ai: boolean };
const DAY = 86_400_000;
const now = Date.now();
const PEOPLE: Person[] = [
  { id: "1", name: "Meera Iyer", email: "meera@neevstudio.in", role: "Owner", lastActive: now - 12 * 60_000, ai: true },
  { id: "2", name: "Kabir Mehta", email: "kabir@neevstudio.in", role: "Admin", lastActive: now - 3 * 3_600_000, ai: true },
  { id: "3", name: "Rohan Das", email: "rohan@neevstudio.in", role: "Member", lastActive: now - 2 * DAY, ai: false },
  { id: "4", name: "Zoya Khan", email: "zoya@neevstudio.in", role: "Member", lastActive: now - 6 * DAY, ai: true },
  { id: "5", name: "Ananya Rao", email: "ananya@agency.example", role: "Viewer", lastActive: now - 21 * DAY, ai: false },
];

export function Team() {
  const [people, setPeople] = useState(PEOPLE);
  const [query, setQuery] = useState("");
  const [roles, setRoles] = useState<string[]>([]);
  const [invites, setInvites] = useState<{ id: string; label: string }[]>([]);
  const [pending, setPending] = useState(["dev@neevstudio.in"]);
  const [inviteError, setInviteError] = useState("");
  const [confirm, dialog] = useConfirm();

  const shown = people.filter((p) => (!roles.length || roles.includes(p.role)) && `${p.name} ${p.email}`.toLowerCase().includes(query.trim().toLowerCase()));
  const counts = (r: Role) => people.filter((p) => p.role === r).length;

  const remove = async (p: Person) => {
    const ok = await confirm({
      title: `Remove ${p.name}?`,
      description: "They lose access straight away. Their orders and notes stay. You can invite them again later.",
      confirmLabel: `Remove ${p.name.split(" ")[0]}`,
      tone: "danger",
    });
    if (ok) {
      setPeople((all) => all.filter((x) => x.id !== p.id));
      toast(`${p.name} removed`);
    }
  };

  return (
    <AppShell page="team" title="Team" description={`${people.length} people, ${pending.length} invited`}>
      <section className="team__invite" aria-labelledby="invite-h">
        <SectionHeader titleId="invite-h" title="Invite people" description="They get an email with a link. Invites last 7 days." headingLevel={2} divider={false} />
        <form
          className="team__invite-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!invites.length) return setInviteError("Add at least one email address.");
            setPending((p) => [...p, ...invites.map((i) => i.label)]);
            toast.success(`Invited ${invites.length} ${invites.length === 1 ? "person" : "people"}`);
            setInvites([]);
          }}
        >
          <div className="team__invite-field">
            <Label htmlFor="invite">Email addresses</Label>
            <TokenInput
              id="invite"
              aria-describedby="invite-help"
              invalid={!!inviteError}
              placeholder="name@studio.in"
              tokens={invites}
              onAdd={(t) => {
                if (!/^\S+@\S+\.\S+$/.test(t)) {
                  setInviteError(`“${t}” isn’t an email address.`);
                  return false;
                }
                setInviteError("");
                setInvites((x) => (x.some((y) => y.id === t) ? x : [...x, { id: t, label: t }]));
              }}
              onRemove={(id) => setInvites((x) => x.filter((y) => y.id !== id))}
            />
            <p id="invite-help" className={inviteError ? "team__error" : "team__help"} aria-live="polite">
              {inviteError || "Press Enter after each address. New people join as Members."}
            </p>
          </div>
          <Button type="submit" variant="primary">
            Send invites
          </Button>
        </form>
        {pending.length > 0 && (
          <ul className="team__pending" aria-label="Waiting to join">
            {pending.map((e) => (
              <li key={e}>
                <Lozenge tone="warning">Invited</Lozenge>
                <span>{e}</span>
                <CloseButton label={`Cancel the invite to ${e}`} size="xs" onClick={() => setPending((p) => p.filter((x) => x !== e))} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="team__list" aria-labelledby="members-h">
        <SectionHeader titleId="members-h" title="Members" headingLevel={2} divider={false} />
        <div className="team__filters">
          <SearchField label="Search people" placeholder="Search by name or email" value={query} onChange={setQuery} shortcut="/" />
          <ChipGroup
            label="Filter by role"
            value={roles}
            onValueChange={setRoles}
            options={(["Owner", "Admin", "Member", "Viewer"] as Role[]).map((r) => ({ value: r, label: r, count: counts(r) }))}
          />
        </div>
        {shown.length ? (
          <Table label="Members">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Role</th>
                <th scope="col">AI assistant</th>
                <th scope="col">Last active</th>
                <th scope="col">
                  <span className="nv-sr-only">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id}>
                  <th scope="row">
                    <span className="team__person">
                      <Avatar name={p.name} />
                      <span>
                        <strong>{p.name}</strong>
                        <span>{p.email}</span>
                      </span>
                    </span>
                  </th>
                  <td>
                    {p.role === "Owner" ? (
                      <span className="shell__muted">Owner</span>
                    ) : (
                      <Select
                        size="sm"
                        aria-label={`Role for ${p.name}`}
                        value={p.role}
                        onChange={(e) => {
                          const role = e.target.value as Role;
                          setPeople((all) => all.map((x) => (x.id === p.id ? { ...x, role } : x)));
                          toast(`${p.name} is now ${role === "Admin" ? "an" : "a"} ${role}`);
                        }}
                      >
                        <option>Admin</option>
                        <option>Member</option>
                        <option>Viewer</option>
                      </Select>
                    )}
                  </td>
                  <td><Lozenge tone={p.ai ? "success" : "neutral"}>{p.ai ? "On" : "Off"}</Lozenge></td>
                  <td>
                    <RelativeTime date={p.lastActive} switchAfterDays={14} locale="en-GB" />
                  </td>
                  <td data-align="end">{p.role !== "Owner" && <Button size="sm" variant="ghost" onClick={() => remove(p)}>Remove</Button>}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <EmptyState
            art={<NeevCharacter kind="pointed" look="down" size={88} />}
            title="Nobody matches"
            description="Try another name, or clear the role filters."
            action={
              <Button
                onClick={() => {
                  setQuery("");
                  setRoles([]);
                }}
              >
                Clear search and filters
              </Button>
            }
          />
        )}
      </section>
      {dialog}
    </AppShell>
  );
}
