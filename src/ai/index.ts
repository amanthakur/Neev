// Everything for AI products. The main entry has it too; import from "@amanthakur/neev/ai" to see at a glance which parts
// of an app are about AI, and load "@amanthakur/neev/ai.css" with it when you don't use the full styles.css.
export type { ChatMessage, ChatChunk, Responder, Source, AgentStep, Attachment, MessagePart } from "./types.ts";
export { useChat, type UseChat, type UseChatOptions, type ChatStatus } from "./use-chat.ts";
export { createMockResponder, textStreamResponder, type MockReply, type TextStreamOptions } from "./responders.ts";
export { Markdown, CodeBlock, type MarkdownProps } from "./markdown.tsx";
export { Citation, SourceList } from "./sources.tsx";
export {
  AiMark,
  AiLabel,
  AiStatus,
  Reasoning,
  AgentSteps,
  Confidence,
  ApprovalCard,
  PromptSuggestions,
  type ConfidenceLevel,
  type ApprovalCardProps,
  type ApprovalState,
  type PromptSuggestion,
} from "./parts.tsx";
export { ChatThread, ChatComposer, Message, MessageActions, type ChatThreadProps, type ChatComposerProps, type MessageProps, type SlashCommand, type RenderPart } from "./chat.tsx";
export { Chatbot, type ChatbotProps } from "./chatbot.tsx";
export { AssistantChat, type AssistantChatProps, type Conversation, type ModelOption } from "./assistant.tsx";
export { AiRulePanel, AiRules, type AiRulePanelProps, type AiRuleTone } from "./rules.tsx";
export { GeneratingBorder, AiButton, AiSkillTag, AiSuggestion, type GeneratingBorderProps, type AiButtonProps, type AiSkillTagProps, type AiSuggestionProps } from "./generative.tsx";
export { ThinkingTrace, AgentProgress, AgentTaskList, ToolCall, useStepRunner, type StepRunnerOptions, type ThinkingTraceProps, type ThinkingStep, type AgentProgressProps, type AgentProgressStep, type AgentTaskListProps, type AgentTask, type ToolCallProps } from "./agent.tsx";
export { WebSearch, Questionnaire, AttachmentTray, WorkingIndicator, PromptLibrary, type WebSearchProps, type WebSearchQuery, type WebResult, type QuestionnaireProps, type Question, type QuestionOption, type QuestionnaireAnswers, type AttachmentTrayProps, type TrayItem, type WorkingIndicatorProps, type PromptLibraryProps, type SavedPrompt } from "./asking.tsx";
export { UsageLimit, AgentBuilder, WeatherCard, StockCard, PlacesCard, type UsageLimitProps, type AgentBuilderProps, type AgentConfig, type AgentTool, type WeatherCardProps, type WeatherKind, type StockCardProps, type PlacesCardProps, type Place } from "./cards.tsx";
export { AgentAvatar, AgentAvatarGroup, AgentCreator, AgentLimitsCard, AgentThinking, formatTokens, AGENT_SHAPES, AGENT_EXPRESSIONS, AGENT_COLORS, type AgentAvatarProps, type AgentAvatarGroupProps, type AgentShape, type AgentExpression, type AgentColor, type AgentProfile, type AgentCreatorProps, type AgentLimitsCardProps, type ContextSegment, type ContextGroup, type PlanLimit, type AgentThinkingProps } from "./crew.tsx";
export { StockCompareCard, Watchlist, MarketSummary, TickerMark, type StockCompareCardProps, type WatchlistProps, type WatchItem, type MarketSummaryProps } from "./markets.tsx";
export { VoiceOrb, Waveform, AudioMessage, VoiceRecorder, PushToTalk, type VoiceState, type VoiceOrbProps, type WaveformProps, type AudioMessageProps, type VoiceRecorderProps, type PushToTalkProps } from "./voice.tsx";
export { formatDuration } from "./duration.ts";
export { StepMark, WorkIndicator, WorkMark, type WorkIndicatorProps } from "./work.tsx";
export { WritingInPlace, DocumentCanvas, ChangeReview, RunHistory, NeedsYou, type WritingInPlaceProps, type DocumentCanvasProps, type ChangeReviewProps, type ChangeState, type RunEvent, type NeedsYouItem } from "./workspace.tsx";
export { diffWords, type DiffPart } from "./diff.ts";
export { AskComposer, MentionTag, MentionList, IdeaStrip, DropArea, RecordingBar, readLink, type AskComposerProps, type AskExtras, type AskTool, type Mention, type Idea, type DropAreaProps, type RecordingBarProps } from "./ask.tsx";
export { CardBoard, RecentFiles, CallCard, SuggestedTask, TaskPanel, type CardBoardProps, type BoardCard, type RecentFilesProps, type RecentFile, type CallCardProps, type SuggestedTaskProps, type TaskPanelProps, type PanelTask } from "./home.tsx";
export { ComposerPanel, ComposerTool, ModelPicker, type ComposerPanelProps, type ComposerToolProps, type ModelPickerProps } from "../components/blocks.tsx";
