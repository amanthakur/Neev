import type { ComponentType } from "react";
import aiRules from "./ai-rules";
import chatbot from "./chatbot";
import assistantChat from "./assistant-chat";
import chatThread from "./chat-thread";
import chatComposer from "./chat-composer";
import useChatDemo from "./use-chat";
import markdown from "./markdown";
import sources from "./sources";
import approvalCard from "./approval-card";
import confidence from "./confidence";
import promptSuggestions from "./prompt-suggestions";
import aiIndicators from "./ai-indicators";
import badge from "./badge";
import button from "./button";
import card from "./card";
import charts from "./charts";
import checkbox from "./checkbox";
import dataTable from "./data-table";
import dialog from "./dialog";
import dropdownMenu from "./dropdown-menu";
import emptyState from "./empty-state";
import formLayout from "./form-layout";
import input from "./input";
import radioGroup from "./radio-group";
import select from "./select";
import sidebarLayout from "./sidebar-layout";
import skeleton from "./skeleton";
import statCard from "./stat-card";
import switchDemo from "./switch";
import table from "./table";
import tabs from "./tabs";
import textarea from "./textarea";
import theme from "./theme";
import toast from "./toast";
import tooltip from "./tooltip";
import topBar from "./top-bar";

export const demos: Record<string, ComponentType> = {
  badge, button, card, charts, checkbox, "data-table": dataTable, dialog, "dropdown-menu": dropdownMenu,
  "empty-state": emptyState, "form-layout": formLayout, input, "radio-group": radioGroup, select,
  "sidebar-layout": sidebarLayout, skeleton, "stat-card": statCard, switch: switchDemo, table, tabs,
  textarea, theme, toast, tooltip, "top-bar": topBar,
  "ai-rules": aiRules, "chatbot": chatbot, "assistant-chat": assistantChat, "chat-thread": chatThread, "chat-composer": chatComposer, "use-chat": useChatDemo, "markdown": markdown, "sources": sources, "approval-card": approvalCard, "confidence": confidence, "prompt-suggestions": promptSuggestions, "ai-indicators": aiIndicators,
};
