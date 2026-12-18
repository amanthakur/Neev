import type { ComponentType } from "react";
import sankeyChartDemo from "./sankey-chart";
import radialBarChartDemo from "./radial-bar-chart";
import stageBarsDemo from "./stage-bars";
import settingsModalDemo from "./settings-modal";
import eventCalendarDemo from "./event-calendar";
import dataGridDemo from "./data-grid";
import socialButtonDemo from "./social-button";
import composerPanelDemo from "./composer-panel";
import modelPickerDemo from "./model-picker";
import generativeUiDemo from "./generative-ui";
import thinkingTraceDemo from "./thinking-trace";
import agentProgressDemo from "./agent-progress";
import agentTaskListDemo from "./agent-task-list";
import toolCallDemo from "./tool-call";
import webSearchDemo from "./web-search";
import questionnaireDemo from "./questionnaire";
import attachmentTrayDemo from "./attachment-tray";
import workingIndicatorDemo from "./working-indicator";
import promptLibraryDemo from "./prompt-library";
import usageLimitDemo from "./usage-limit";
import agentBuilderDemo from "./agent-builder";
import weatherCardDemo from "./weather-card";
import stockCardDemo from "./stock-card";
import placesCardDemo from "./places-card";
import numberFieldDemo from "./number-field";
import searchFieldDemo from "./search-field";
import colorPickerDemo from "./color-picker";
import chipGroupDemo from "./chip-group";
import closeButtonDemo from "./close-button";
import meterDemo from "./meter";
import carouselDemo from "./carousel";
import areaChartDemo from "./area-chart";
import comboChartDemo from "./combo-chart";
import scatterChartDemo from "./scatter-chart";
import radarChartDemo from "./radar-chart";
import barListDemo from "./bar-list";
import funnelChartDemo from "./funnel-chart";
import heatmapDemo from "./heatmap";
import actionListDemo from "./action-list";
import actionBarDemo from "./action-bar";
import navListDemo from "./nav-list";
import segmentedControlDemo from "./segmented-control";
import selectPanelDemo from "./select-panel";
import tokenInputDemo from "./token-input";
import underlineNavDemo from "./underline-nav";
import detailsDemo from "./details";
import counterLabelDemo from "./counter-label";
import keybindingHintDemo from "./keybinding-hint";
import relativeTimeDemo from "./relative-time";
import copyButtonDemo from "./copy-button";
import truncateDemo from "./truncate";
import confirmationDialogDemo from "./confirmation-dialog";
import featuredIconDemo from "./featured-icon";
import commandMenuDemo from "./command-menu";
import fileUploaderDemo from "./file-uploader";
import buttonGroupDemo from "./button-group";
import dividerDemo from "./divider";
import sectionHeaderDemo from "./section-header";
import filterBarDemo from "./filter-bar";
import activityFeedDemo from "./activity-feed";
import notificationListDemo from "./notification-list";
import progressCircleDemo from "./progress-circle";
import gaugeDemo from "./gauge";
import donutChartDemo from "./donut-chart";
import treeViewDemo from "./tree-view";
import codeInputDemo from "./code-input";
import ratingDemo from "./rating";
import contextMenuDemo from "./context-menu";
import badgeGroupDemo from "./badge-group";
import generatingBorder from "./generating-border";
import aiButton from "./ai-button";
import aiSkillTag from "./ai-skill-tag";
import aiSuggestion from "./ai-suggestion";
import breadcrumbs from "./breadcrumbs";
import pagination from "./pagination";
import menuDemo from "./menu";
import pageHeader from "./page-header";
import panelDemo from "./panel";
import codeDemo from "./code";
import tableTree from "./table-tree";
import sortableList from "./sortable-list";
import banner from "./banner";
import sectionMessage from "./section-message";
import inlineMessage from "./inline-message";
import popup from "./popup";
import inlineDialog from "./inline-dialog";
import drawer from "./drawer";
import spotlight from "./spotlight";
import avatar from "./avatar";
import avatarGroup from "./avatar-group";
import imageDemo from "./image";
import tile from "./tile";
import objectIcon from "./object-icon";
import lozenge from "./lozenge";
import tagDemo from "./tag";
import dateLabel from "./date-label";
import spinner from "./spinner";
import progressBar from "./progress-bar";
import progressDots from "./progress-dots";
import progressTracker from "./progress-tracker";
import commentDemo from "./comment";
import calendarDemo from "./calendar";
import datePicker from "./date-picker";
import timePicker from "./time-picker";
import dateTimePicker from "./date-time-picker";
import combobox from "./combobox";
import rangeDemo from "./range";
import inlineEdit from "./inline-edit";
import box from "./box";
import stack from "./stack";
import inlineDemo from "./inline";
import flex from "./flex";
import gridDemo from "./grid";
import bleed from "./bleed";
import textDemo from "./text";
import heading from "./heading";
import metricText from "./metric-text";
import pressable from "./pressable";
import linkDemo from "./link";
import focusRing from "./focus-ring";
import visuallyHidden from "./visually-hidden";
import portal from "./portal";
import responsive from "./responsive";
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
  "box": box, "stack": stack, "inline": inlineDemo, "flex": flex, "grid": gridDemo, "bleed": bleed, "text": textDemo, "heading": heading, "metric-text": metricText, "pressable": pressable, "link": linkDemo, "focus-ring": focusRing, "visually-hidden": visuallyHidden, "portal": portal, "responsive": responsive,
  "calendar": calendarDemo, "date-picker": datePicker, "time-picker": timePicker, "date-time-picker": dateTimePicker, "combobox": combobox, "range": rangeDemo, "inline-edit": inlineEdit,
  "avatar": avatar, "avatar-group": avatarGroup, "image": imageDemo, "tile": tile, "object-icon": objectIcon, "lozenge": lozenge, "tag": tagDemo, "date-label": dateLabel, "spinner": spinner, "progress-bar": progressBar, "progress-dots": progressDots, "progress-tracker": progressTracker, "comment": commentDemo,
  "banner": banner, "section-message": sectionMessage, "inline-message": inlineMessage, "popup": popup, "inline-dialog": inlineDialog, "drawer": drawer, "spotlight": spotlight,
  "breadcrumbs": breadcrumbs, "pagination": pagination, "menu": menuDemo, "page-header": pageHeader, "panel": panelDemo, "code": codeDemo, "table-tree": tableTree, "sortable-list": sortableList,
  "generating-border": generatingBorder, "ai-button": aiButton, "ai-skill-tag": aiSkillTag, "ai-suggestion": aiSuggestion,
  "ai-rules": aiRules, "chatbot": chatbot, "assistant-chat": assistantChat, "chat-thread": chatThread, "chat-composer": chatComposer, "use-chat": useChatDemo, "markdown": markdown, "sources": sources, "approval-card": approvalCard, "confidence": confidence, "prompt-suggestions": promptSuggestions, "ai-indicators": aiIndicators,
  "featured-icon": featuredIconDemo, "command-menu": commandMenuDemo, "file-uploader": fileUploaderDemo, "button-group": buttonGroupDemo, "divider": dividerDemo, "section-header": sectionHeaderDemo, "filter-bar": filterBarDemo, "activity-feed": activityFeedDemo, "notification-list": notificationListDemo, "progress-circle": progressCircleDemo, "gauge": gaugeDemo, "donut-chart": donutChartDemo, "tree-view": treeViewDemo, "code-input": codeInputDemo, "rating": ratingDemo, "context-menu": contextMenuDemo, "badge-group": badgeGroupDemo,
  "action-list": actionListDemo, "action-bar": actionBarDemo, "nav-list": navListDemo, "segmented-control": segmentedControlDemo, "select-panel": selectPanelDemo, "token-input": tokenInputDemo, "underline-nav": underlineNavDemo, "details": detailsDemo, "counter-label": counterLabelDemo, "keybinding-hint": keybindingHintDemo, "relative-time": relativeTimeDemo, "copy-button": copyButtonDemo, "truncate": truncateDemo, "confirmation-dialog": confirmationDialogDemo,
  "generative-ui": generativeUiDemo, "thinking-trace": thinkingTraceDemo, "agent-progress": agentProgressDemo, "agent-task-list": agentTaskListDemo, "tool-call": toolCallDemo, "web-search": webSearchDemo, "questionnaire": questionnaireDemo, "attachment-tray": attachmentTrayDemo, "working-indicator": workingIndicatorDemo, "prompt-library": promptLibraryDemo, "usage-limit": usageLimitDemo, "agent-builder": agentBuilderDemo, "weather-card": weatherCardDemo, "stock-card": stockCardDemo, "places-card": placesCardDemo, "number-field": numberFieldDemo, "search-field": searchFieldDemo, "color-picker": colorPickerDemo, "chip-group": chipGroupDemo, "close-button": closeButtonDemo, "meter": meterDemo, "carousel": carouselDemo, "area-chart": areaChartDemo, "combo-chart": comboChartDemo, "scatter-chart": scatterChartDemo, "radar-chart": radarChartDemo, "bar-list": barListDemo, "funnel-chart": funnelChartDemo, "heatmap": heatmapDemo,
  "sankey-chart": sankeyChartDemo, "radial-bar-chart": radialBarChartDemo, "stage-bars": stageBarsDemo, "settings-modal": settingsModalDemo, "event-calendar": eventCalendarDemo, "data-grid": dataGridDemo, "social-button": socialButtonDemo, "composer-panel": composerPanelDemo, "model-picker": modelPickerDemo,
};
