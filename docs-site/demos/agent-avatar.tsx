"use client";

import { AgentAvatar, AgentAvatarGroup, AGENT_SHAPES, AGENT_EXPRESSIONS, AGENT_COLORS } from "neev";

export default function AgentAvatarDemo() {
  return (
    <div className="demo-stack">
      <div className="demo-row">
        {AGENT_SHAPES.map((shape, i) => (
          <AgentAvatar key={shape} name={shape} shape={shape} color={AGENT_COLORS[i % AGENT_COLORS.length]} expression={AGENT_EXPRESSIONS[i % AGENT_EXPRESSIONS.length]} />
        ))}
      </div>
      <div className="demo-row">
        <AgentAvatar name="Ira" size="xs" />
        <AgentAvatar name="Ira" size="sm" />
        <AgentAvatar name="Ira" size="md" state="thinking" />
        <AgentAvatar name="Ira" size="lg" state="speaking" expression="happy" />
        <AgentAvatar name="Ira" size="xl" color="jade" shape="bloom" expression="curious" />
      </div>
      <AgentAvatarGroup
        agents={[
          { name: "Ira", shape: "pebble", color: "indigo" },
          { name: "Kavi", shape: "petal", color: "rose" },
          { name: "Tara", shape: "gem", color: "sky" },
          { name: "Mehul", shape: "square", color: "amber" },
          { name: "Noor", shape: "moon", color: "jade" },
          { name: "Zia", shape: "spark", color: "slate" },
        ]}
      />
    </div>
  );
}
