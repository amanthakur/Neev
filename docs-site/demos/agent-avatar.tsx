"use client";

import { AgentAvatar, AgentAvatarGroup, NEEV_CHARACTERS, AGENT_EXPRESSIONS } from "@amanthakur/neev";

export default function AgentAvatarDemo() {
  return (
    <div className="demo-stack">
      <div className="demo-row">
        {NEEV_CHARACTERS.map((shape, i) => (
          <AgentAvatar key={shape} name={shape} shape={shape} expression={AGENT_EXPRESSIONS[i % AGENT_EXPRESSIONS.length]} />
        ))}
      </div>
      <div className="demo-row">
        <AgentAvatar name="Ira" size="xs" />
        <AgentAvatar name="Ira" size="sm" />
        <AgentAvatar name="Ira" size="md" state="thinking" />
        <AgentAvatar name="Ira" size="lg" state="speaking" expression="happy" />
        <AgentAvatar name="Ira" size="xl" color="jade" shape="stepped" expression="curious" />
      </div>
      <AgentAvatarGroup
        agents={[
          { name: "Ira", shape: "round" },
          { name: "Kavi", shape: "cusped" },
          { name: "Tara", shape: "stepped" },
          { name: "Mehul", shape: "pointed" },
          { name: "Noor", shape: "round", color: "indigo" },
          { name: "Zia", shape: "stepped", color: "amber" },
        ]}
      />
    </div>
  );
}
