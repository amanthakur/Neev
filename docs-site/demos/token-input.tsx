"use client";

import { useState } from "react";
import { Label, TokenInput } from "@amanthakur/neev";

export default function TokenInputDemo() {
  const [people, setPeople] = useState([{ id: "meera@neevstudio.in", label: "meera@neevstudio.in" }]);
  const [error, setError] = useState("");
  return (
    <div className="demo-field demo-wide">
      <Label htmlFor="invite">Invite by email</Label>
      <TokenInput
        id="invite"
        aria-describedby="invite-help"
        invalid={!!error}
        placeholder="name@studio.in"
        tokens={people}
        onAdd={(text) => {
          if (!/^\S+@\S+\.\S+$/.test(text)) {
            setError(`“${text}” isn’t an email address. Check for a missing @ or dot.`);
            return false;
          }
          if (people.some((p) => p.id === text)) {
            setError(`${text} is already on the list.`);
            return false;
          }
          setError("");
          setPeople((all) => [...all, { id: text, label: text }]);
        }}
        onRemove={(id) => setPeople((all) => all.filter((p) => p.id !== id))}
      />
      <p id="invite-help" className={error ? "demo-error" : "demo-help"} aria-live="polite">
        {error || "Press Enter or type a comma after each address."}
      </p>
    </div>
  );
}
