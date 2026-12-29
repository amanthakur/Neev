"use client";

// Neev-AI-Native: the front door of an AI app. A hello, one box and five quick starts, in front of a
// doorway of light. Asking moves the box to the foot of the page and the light with it. Answers are
// ready-made; swap `respond` in data.ts for your own AI.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import {
  ActionList,
  AskComposer,
  Avatar,
  Button,
  ChatThread,
  Drawer,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  Icon,
  ModelPicker,
  NeevCharacter,
  Popup,
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarItem,
  SidebarLayout,
  SidebarNav,
  SidebarTrigger,
  SkipLink,
  Switch,
  Tooltip,
  UsageLimit,
  useChat,
  useReducedMotion,
  useSidebar,
  useTheme,
  type Attachment,
  type ChatMessage,
} from "@amanthakur/neev";
import { heart, sparkles } from "@amanthakur/neev/icons";
import { GREETING_ID, greeting } from "./greeting";
import { ALL, MODELS, MORE, PAST, STARTS, nextIdeas, respond, type Chat, type Start } from "./data";
import { Talk } from "./talk";
import "./neev-ai-native.css";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
type Panel = "saved" | "history" | "settings" | null;

/** Slides the box from where it was to where it is, when the page changes between hello and chat. */
function useMove(key: unknown) {
  const el = useRef<HTMLDivElement>(null);
  const was = useRef<number | undefined>(undefined);
  const reduced = useReducedMotion();
  useIsoLayoutEffect(() => {
    const node = el.current;
    if (!node) return;
    const from = was.current;
    const to = node.getBoundingClientRect().top;
    if (from !== undefined && !reduced && Math.abs(from - to) > 8) {
      node.animate?.([{ transform: `translateY(${from - to}px)` }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }
    return () => {
      was.current = node.getBoundingClientRect().top;
    };
  }, [key, reduced]);
  return el;
}

function Chats({ chats, saved, onOpen, onSave }: { chats: Chat[]; saved?: boolean; onOpen: (c: Chat) => void; onSave: (id: string) => void }) {
  if (!chats.length)
    return <EmptyState icon={saved ? heart : "clock"} title={saved ? "Nothing saved yet" : "No chats yet"} description={saved ? "Press the heart in a chat to keep it here." : "Your chats appear here after you ask something."} />;
  return ["Today", "Yesterday", "Last week"].map((when) => {
    const list = chats.filter((c) => c.when === when);
    if (!list.length) return null;
    return (
      <section key={when} className="nat-chats" aria-labelledby={`nat-${when.replace(" ", "-")}`}>
        <h3 id={`nat-${when.replace(" ", "-")}`}>{when}</h3>
        <ul>
          {list.map((c) => (
            <li key={c.id}>
              <button type="button" className="nat-chats__open" onClick={() => onOpen(c)}>
                {c.title}
              </button>
              <button type="button" className="nat-heart" aria-pressed={c.saved} aria-label={`Save “${c.title}”`} onClick={() => onSave(c.id)}>
                <Icon name={heart} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  });
}

const never = () => () => {};

/** The person, at the foot of the side bar, and everything that is about them. */
function Profile({ onSettings }: { onSettings: () => void }) {
  const { setDrawer } = useSidebar();
  const { theme, setTheme } = useTheme();
  const go = (href: string) => () => window.location.assign(href);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger variant="ghost" className="nat-me" title="Your account">
        <Avatar name="Meera Iyer" decorative />
        <span className="nat-me__who">
          <strong>Meera Iyer</strong>
          <span>Neev Plus</span>
        </span>
        <Icon name="chevron-up" className="nat-me__sign" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" label="Your account" className="nat-menu">
        <DropdownMenuLabel className="nat-menu__top">
          <Avatar name="Meera Iyer" size="lg" decorative />
          <span className="nat-me__who">
            <strong>Meera Iyer</strong>
            <span>meera@neevstudio.in</span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon="user" onSelect={go("../account/")}>
          Your account
        </DropdownMenuItem>
        <DropdownMenuItem icon={sparkles} onSelect={go("../billing/")}>
          Your plan
        </DropdownMenuItem>
        <DropdownMenuItem
          icon="settings"
          onSelect={() => {
            setDrawer(false);
            onSettings();
          }}
        >
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem icon="help" onSelect={go("../support/")}>
          Help and support
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          label="Theme"
          layout="row"
          value={theme}
          onValueChange={setTheme}
          options={[
            { value: "system", label: "Device", icon: "auto" },
            { value: "light", label: "Light", icon: "sun" },
            { value: "dark", label: "Dark", icon: "moon" },
          ]}
        />
        <DropdownMenuSeparator />
        <DropdownMenuItem icon="logout" onSelect={go("../sign-in/")}>
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function NeevAiNative() {
  const hello = useSyncExternalStore(never, () => greeting(new Date().getHours()), () => "Hello");
  const [chats, setChats] = useState<Chat[]>(PAST);
  const [keep, setKeep] = useState(true);
  const put = (messages: ChatMessage[], change?: Partial<Chat>) => {
    const first = messages[0];
    if (!first) return;
    const done = messages.map((m) => (m.status === "streaming" ? { ...m, status: "stopped" as const } : m));
    setChats((all) => {
      const old = all.find((c) => c.id === first.id);
      const next: Chat = { id: first.id, when: "Today", title: first.content || first.attachments?.[0]?.name || "New chat", saved: false, ...old, messages: done, ...change };
      return old ? all.map((c) => (c.id === first.id ? next : c)) : [next, ...all];
    });
  };
  const chat = useChat({ respond, onFinish: (m) => keep && put(m) });
  const [model, setModel] = useState("fast");
  const [start, setStart] = useState<Start | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [talk, setTalk] = useState(false);
  const [calm, setCalm] = useState(false);
  const [looking, setLooking] = useState(false);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(rest.current), []);

  const talking = chat.messages.length > 0;
  const busy = chat.status === "streaming";
  const now = talking ? chats.find((c) => c.id === chat.messages[0].id) : undefined;
  const box = useMove(talking);
  const write = () => requestAnimationFrame(() => box.current?.querySelector("textarea")?.focus());

  const fresh = () => {
    if (keep) put(chat.messages);
    chat.stop();
    chat.clear();
    setStart(null);
    write();
  };
  const open = (c: Chat) => {
    if (keep) put(chat.messages);
    chat.stop();
    chat.setMessages(c.messages);
    setPanel(null);
  };
  const choose = (s: Start) => {
    setStart(start?.id === s.id ? null : s);
    write();
  };
  const save = (id: string) => setChats((all) => all.map((c) => (c.id === id ? { ...c, saved: !c.saved } : c)));
  const shown = start && MORE.includes(start) ? [...STARTS, start] : STARTS;

  return (
    <SidebarLayout defaultCollapsed className="nat">
      <SkipLink />
      <Sidebar label="Neev">
        <SidebarHeader>
          <strong className="nat-name nv-sidebar__hide-on-rail">Neev-AI-Native</strong>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarNav label="Chats" className="nat-rail">
          <SidebarItem as="button" className="nat-new" icon="plus" onClick={fresh}>
            New chat
          </SidebarItem>
          <SidebarItem as="button" icon={heart} onClick={() => setPanel("saved")}>
            Saved
          </SidebarItem>
          <SidebarItem as="button" icon="clock" onClick={() => setPanel("history")}>
            History
          </SidebarItem>
        </SidebarNav>
        <SidebarFooter>
          <Profile onSettings={() => setPanel("settings")} />
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="nat__inset" data-talking={talking || undefined} data-busy={busy || undefined} data-calm={calm || undefined}>
        <div className="nat-light" aria-hidden="true">
          <span className="nat-light__arch" />
          <span className="nat-light__door" />
        </div>

        <header className="nat-bar">
          <SidebarTrigger />
          <ModelPicker models={MODELS} value={model} onChange={setModel} />
          <span className="nat-bar__gap" />
          {talking && (
            <Tooltip content={now?.saved ? "Saved" : "Save this chat"} side="bottom" describes={false}>
              <button type="button" className="nat-heart" aria-pressed={!!now?.saved} aria-label="Save this chat" onClick={() => put(chat.messages, { saved: !now?.saved })}>
                <Icon name={heart} />
              </button>
            </Tooltip>
          )}
          <Popup
            label="Neev Plus"
            placement={{ side: "bottom", align: "end" }}
            trigger={(p) => (
              <Button {...p} size="sm" icon={sparkles} className="nat-pill nat-plus">
                Plus
              </Button>
            )}
          >
            <div className="nat-plan">
              <h2>You have Neev Plus</h2>
              <UsageLimit label="Deep answers" used={12} limit={50} resets="on 1 January" appearance="inline" />
              <a href="../billing/">See your plan</a>
            </div>
          </Popup>
        </header>

        <main id="content" tabIndex={-1} className="nat-main">
          {talking ? (
            <>
              <h1 className="nv-sr-only">{chat.messages[0].content || "Chat with Neev"}</h1>
              <ChatThread className="nat-thread" headingLevel={2} messages={chat.messages} activity={chat.activity} assistantName="Neev" onRetry={chat.retry} onEdit={chat.edit} onFeedback={chat.setFeedback} label="Chat with Neev" />
            </>
          ) : (
            <div className="nat-hello">
              <h1>
                {/* page.tsx sets the same words before the first paint, so they never change in front of you. */}
                <span id={GREETING_ID} suppressHydrationWarning>
                  {hello}
                </span>
                , Meera
              </h1>
              <p>What are we making today?</p>
              <NeevCharacter kind="round" look={looking ? "down" : "pointer"} size={92} className="nat-hello__neev" />
            </div>
          )}

          <div
            ref={box}
            className="nat-box"
            onInput={() => {
              setLooking(true);
              clearTimeout(rest.current);
              rest.current = setTimeout(() => setLooking(false), 1400);
            }}
          >
            <AskComposer
              label="Ask Neev"
              onSend={(text, { files, mentions }) => {
                const sent: Attachment[] = [...mentions.map((m) => ({ id: m.id, name: m.label, icon: m.icon ?? ("link" as const) })), ...files];
                chat.send(text, sent);
              }}
              busy={busy}
              onStop={chat.stop}
              onTalk={() => setTalk(true)}
              ideas={talking && !busy ? nextIdeas(chat.messages) : []}
              attachments
              voice
              placeholder={talking ? "Ask a follow-up" : (start?.hint ?? "Ask Neev anything")}
            />
          </div>

          {!talking && (
            <div className="nat-starts">
              <ul className="nat-chips" aria-label="Quick starts">
                {shown.map((s) => (
                  <li key={s.id}>
                    <button type="button" className="nat-chip" aria-pressed={start?.id === s.id} onClick={() => choose(s)}>
                      <Icon name={s.icon} />
                      {s.label}
                    </button>
                  </li>
                ))}
                <li>
                  <Popup
                    label="More quick starts"
                    placement={{ side: "bottom", align: "end" }}
                    trigger={(p) => (
                      <button {...p} type="button" className="nat-chip">
                        <Icon name="grid" />
                        More
                      </button>
                    )}
                  >
                    {(close) => (
                      <ActionList
                        label="More quick starts"
                        items={MORE.map((s) => ({
                          id: s.id,
                          label: s.label,
                          leading: s.icon,
                          onSelect: () => {
                            close();
                            setStart(ALL.find((x) => x.id === s.id)!);
                            write();
                          },
                        }))}
                      />
                    )}
                  </Popup>
                </li>
              </ul>
              {start && (
                <ul key={start.id} className="nat-ideas" aria-label={`Ideas for ${start.label}`}>
                  {start.ideas.map((i, n) => (
                    <li key={i.ask} style={{ "--n": n } as CSSProperties}>
                      <button type="button" onClick={() => chat.send(i.ask)}>
                        {i.ask}
                        <Icon name="arrow-up" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </main>

        <footer className="nat-foot">
          <div>
            Neev can make mistakes, so check what matters.{" "}
            <Popup
              label="Your privacy"
              placement={{ side: "top", align: "center" }}
              trigger={(p) => (
                <button {...p} type="button">
                  Your privacy
                </button>
              )}
            >
              <div className="nat-plan">
                <h2>Your privacy</h2>
                <p>This is an example with ready answers. Nothing you type or add leaves this page, and it is gone when you close it.</p>
                <p>When you talk, your browser may use its own online service to turn speech into words.</p>
              </div>
            </Popup>
          </div>
        </footer>
      </SidebarInset>

      <Drawer open={panel === "saved" || panel === "history"} onOpenChange={(o) => !o && setPanel(null)} side="left" size="sm" title={panel === "saved" ? "Saved" : "History"}>
        <Chats saved={panel === "saved"} chats={panel === "saved" ? chats.filter((c) => c.saved) : chats} onOpen={open} onSave={save} />
      </Drawer>
      <Drawer open={panel === "settings"} onOpenChange={(o) => !o && setPanel(null)} side="left" size="sm" title="Settings">
        <div className="nat-settings">
          <Switch label="Light in the doorway" checked={!calm} onCheckedChange={(on) => setCalm(!on)} />
          <Switch label="Keep new chats in History" checked={keep} onCheckedChange={setKeep} />
        </div>
      </Drawer>

      {talk && (
        <Talk
          onEnd={(messages) => {
            setTalk(false);
            if (messages.length) {
              const all = [...chat.messages, ...messages];
              chat.setMessages(all);
              if (keep) put(all);
            }
            write();
          }}
        />
      )}
    </SidebarLayout>
  );
}
