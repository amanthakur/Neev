// Neev: import components from "@amanthakur/neev" and styles once from "@amanthakur/neev/styles.css".
export { cx } from "./lib/cx.ts";
export { Icon, iconNames, type IconGlyph, type IconName, type IconSource } from "./lib/icons.tsx";
export { ThemeProvider, ThemeScript, useTheme, type Theme } from "./lib/theme.tsx";
export { useReducedMotion } from "./lib/hooks.ts";
export { PressMotion, usePressMotion, useEntrance, justPressed } from "./lib/press.tsx";
export { NumberRoll } from "./components/number-roll.tsx";
export { useDone } from "./lib/hooks.ts";
export { useSpring, flip, useFlipList, useHeightMotion, type SpringOptions, type SpringController, type FlipOptions } from "./lib/motion.ts";
export { useMicrophone, useRecorder, useSpeechToText, useTextToSpeech, readLevel, getPeaks, formatClock, micErrorMessage, type Microphone, type MicStatus, type MicrophoneOptions, type Recorder, type RecorderState, type RecorderOptions, type Recording, type SpeechToText, type SpeechToTextOptions, type TextToSpeech, type TextToSpeechOptions } from "./lib/voice.ts";

export { Button, type ButtonProps, type ButtonLinkProps, type ButtonVariant, type ButtonSize } from "./components/button.tsx";
export { Label, Input, Textarea, Select, type InputProps, type SelectProps, type ControlSize } from "./components/field.tsx";
export { Checkbox, RadioGroup, Radio, Switch, type CheckboxProps, type RadioGroupProps, type RadioProps, type SwitchProps } from "./components/choice.tsx";
export { Badge, type BadgeTone, type BadgeProps } from "./components/badge.tsx";
export { Card, CardHeader, CardBody, CardFooter, type CardProps } from "./components/card.tsx";
export { Dialog, DialogTrigger, DialogContent, DialogFooter, DialogClose, type DialogProps, type DialogContentProps } from "./components/dialog.tsx";
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  type DropdownMenuContentProps,
  type DropdownMenuRadioGroupProps,
} from "./components/dropdown-menu.tsx";
export { Tabs, TabsList, TabsTrigger, TabsPanel, type TabsProps } from "./components/tabs.tsx";
export { Tooltip, type TooltipProps } from "./components/tooltip.tsx";
export { Toaster, toast, type ToastOptions, type ToastTone } from "./components/toast.tsx";

export {
  SidebarLayout,
  Sidebar,
  SidebarHeader,
  SidebarNav,
  SidebarGroupLabel,
  SidebarItem,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
  TopBar,
  TopBarTitle,
  TopBarActions,
  useSidebar,
  type SidebarItemProps,
} from "./components/sidebar-layout.tsx";
export { BlockPrint, type BlockPrintProps, type BlockPrintMotif } from "./components/block-print.tsx";
export { StatCard, StatRow, type StatCardProps } from "./components/stat-card.tsx";
export { Skeleton, EmptyState, type EmptyStateProps } from "./components/feedback.tsx";
export { Table, DataTable, type Column, type DataTableProps, type SortState } from "./components/data-table.tsx";
export { LineChart, BarChart, type Series, type LineChartProps, type BarChartProps } from "./components/chart.tsx";
export { FormLayout, FormSection, Field, FormActions, type FieldProps } from "./components/form-layout.tsx";
export { ThemeToggle } from "./components/theme-toggle.tsx";

// AI
export type { ChatMessage, ChatChunk, Responder, Source, AgentStep, Attachment, MessagePart } from "./ai/types.ts";
export { useChat, type UseChat, type UseChatOptions, type ChatStatus } from "./ai/use-chat.ts";
export { createMockResponder, textStreamResponder, type MockReply, type TextStreamOptions } from "./ai/responders.ts";
export { Markdown, CodeBlock, type MarkdownProps } from "./ai/markdown.tsx";
export { Citation, SourceList } from "./ai/sources.tsx";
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
} from "./ai/parts.tsx";
export { ChatThread, ChatComposer, Message, MessageActions, type ChatThreadProps, type ChatComposerProps, type MessageProps, type SlashCommand, type RenderPart } from "./ai/chat.tsx";
export { Chatbot, type ChatbotProps } from "./ai/chatbot.tsx";
export { AssistantChat, type AssistantChatProps, type Conversation, type ModelOption } from "./ai/assistant.tsx";
export { AiRulePanel, AiRules, type AiRulePanelProps, type AiRuleTone } from "./ai/rules.tsx";

// Foundations: layout and type primitives, responsive helpers.
export {
  Box,
  Stack,
  Inline,
  Flex,
  Grid,
  GridItem,
  Bleed,
  Text,
  Heading,
  MetricText,
  Pressable,
  Link,
  FocusRing,
  VisuallyHidden,
  Portal,
  Show,
  Hide,
  type BoxProps,
  type StackProps,
  type InlineProps,
  type FlexProps,
  type GridProps,
  type GridItemProps,
  type BleedProps,
  type TextProps,
  type HeadingProps,
  type HeadingSize,
  type MetricTextProps,
  type PressableProps,
  type LinkProps,
  type Space,
  type NegativeSpace,
  type Radius,
  type Surface,
  type Tone,
} from "./components/primitives.tsx";
export { SkipLink } from "./components/skip-link.tsx";
export { breakpoints, useMediaQuery, useBreakpoint, mediaAbove, mediaBelow, type Breakpoint, type Responsive } from "./lib/responsive.ts";

// Forms: dates, times, searchable select, range, inline edit.
export { Calendar, DatePicker, TimePicker, DateTimePicker, type CalendarProps, type DatePickerProps, type TimePickerProps, type DateTimePickerProps } from "./components/date.tsx";
export { Combobox, type ComboboxProps, type ComboboxOption } from "./components/combobox.tsx";
export { Range, type RangeProps } from "./components/range.tsx";
export { InlineEdit, type InlineEditProps } from "./components/inline-edit.tsx";
export { formatDate, formatTime, parseTypedDate, parseTypedTime, todayISO, type ISODate } from "./lib/dates.ts";

// Images, labels, loading and status.
export { Avatar, AvatarGroup, Image, Tile, ObjectIcon, objectTypes, initials, type AvatarProps, type AvatarGroupProps, type AvatarSize, type Presence, type AvatarStatus, type ImageProps, type TileProps, type ObjectType } from "./components/images.tsx";
export { Lozenge, Tag, TagGroup, DateLabel, type LozengeProps, type TagProps, type DateLabelProps, type LabelTone } from "./components/labels.tsx";
export { Spinner, ProgressBar, ProgressDots, ProgressTracker, type SpinnerProps, type ProgressBarProps, type ProgressDotsProps, type TrackerStep } from "./components/progress.tsx";
export { Comment, type CommentProps, type CommentAction } from "./components/comment.tsx";

// Messages and overlays.
export { Banner, SectionMessage, InlineMessage, type BannerProps, type SectionMessageProps, type InlineMessageProps, type MessageTone, type MessageAction } from "./components/messages.tsx";
export { Popup, InlineDialog, Drawer, Spotlight, type PopupProps, type PopupTriggerProps, type InlineDialogProps, type DrawerProps, type SpotlightProps, type SpotlightStep } from "./components/overlays.tsx";

// Navigation, layout, code and data.
export { Breadcrumbs, Pagination, pageItems, MenuGroup, MenuSection, MenuItem, type Crumb, type BreadcrumbsProps, type PaginationProps, type MenuItemProps } from "./components/navigation.tsx";
export { Page, PageHeader, Panel, type PageProps, type PageHeaderProps, type PanelProps } from "./components/page.tsx";
export { Code, type CodeBlockProps } from "./components/code.tsx";
export { TableTree, type TableTreeProps, type TreeColumn } from "./components/table-tree.tsx";
export { SortableList, type SortableListProps } from "./components/sortable.tsx";
export { GeneratingBorder, AiButton, AiSkillTag, AiSuggestion, type GeneratingBorderProps, type AiButtonProps, type AiSkillTagProps, type AiSuggestionProps } from "./ai/generative.tsx";
export { FeaturedIcon, type FeaturedIconProps } from "./components/featured-icon.tsx";
export { CommandMenu, type CommandMenuProps, type CommandItem, type CommandGroup } from "./components/command-menu.tsx";
export { FileUploader, formatBytes, type FileUploaderProps, type UploadItem } from "./components/file-uploader.tsx";
export { ButtonGroup, Divider, SectionHeader, FilterBar, type ButtonGroupProps, type DividerProps, type SectionHeaderProps, type FilterBarProps, type AppliedFilter } from "./components/structure.tsx";
export { ActivityFeed, NotificationList, type ActivityFeedProps, type ActivityItem, type NotificationListProps, type NotificationItem } from "./components/feeds.tsx";
export { ProgressCircle, Gauge, DonutChart, type ProgressCircleProps, type GaugeProps, type DonutChartProps } from "./components/rings.tsx";
export { TreeView, type TreeViewProps, type TreeNode } from "./components/tree-view.tsx";
export { CodeInput, Rating, ContextMenu, BadgeGroup, type CodeInputProps, type RatingProps, type ContextMenuProps, type ContextMenuItem, type BadgeGroupProps } from "./components/small-inputs.tsx";
export { ActionList, type ActionListProps, type ActionListItem, type ActionListGroup } from "./components/action-list.tsx";
export { ActionBar, type ActionBarProps, type ActionBarItem, type ActionBarAction } from "./components/action-bar.tsx";
export { NavList, type NavListProps, type NavListItem, type NavListGroup } from "./components/nav-list.tsx";
export { SegmentedControl, SelectPanel, TokenInput, type SegmentedControlProps, type SegmentedOption, type SelectPanelProps, type SelectPanelItem, type TokenInputProps } from "./components/choosers.tsx";
export { CounterLabel, KeybindingHint, RelativeTime, formatRelative, CopyButton, Truncate, Details, ConfirmationDialog, useConfirm, UnderlineNav, type CounterLabelProps, type KeybindingHintProps, type RelativeTimeProps, type CopyButtonProps, type TruncateProps, type DetailsProps, type ConfirmOptions, type ConfirmationDialogProps, type UnderlineNavProps, type UnderlineNavItem } from "./components/bits.tsx";
export { ThinkingTrace, AgentProgress, AgentTaskList, ToolCall, useStepRunner, type StepRunnerOptions, type ThinkingTraceProps, type ThinkingStep, type AgentProgressProps, type AgentProgressStep, type AgentTaskListProps, type AgentTask, type ToolCallProps } from "./ai/agent.tsx";
export { WebSearch, Questionnaire, AttachmentTray, WorkingIndicator, PromptLibrary, type WebSearchProps, type WebSearchQuery, type WebResult, type QuestionnaireProps, type Question, type QuestionOption, type QuestionnaireAnswers, type AttachmentTrayProps, type TrayItem, type WorkingIndicatorProps, type PromptLibraryProps, type SavedPrompt } from "./ai/asking.tsx";
export { UsageLimit, AgentBuilder, WeatherCard, StockCard, PlacesCard, type UsageLimitProps, type AgentBuilderProps, type AgentConfig, type AgentTool, type WeatherCardProps, type WeatherKind, type StockCardProps, type PlacesCardProps, type Place } from "./ai/cards.tsx";
export { CloseButton, SearchField, NumberField, Meter, ChipGroup, ColorPicker, Carousel, type CloseButtonProps, type SearchFieldProps, type NumberFieldProps, type MeterProps, type ChipGroupProps, type ChipOption, type ColorPickerProps, type CarouselProps } from "./components/controls.tsx";
export { AreaChart, ComboChart, ScatterChart, RadarChart, BarList, FunnelChart, Heatmap, type AreaChartProps, type ComboChartProps, type ScatterChartProps, type RadarChartProps, type BarListProps, type BarListItem, type FunnelChartProps, type FunnelStage, type HeatmapProps } from "./components/charts-2.tsx";
export { SankeyChart, RadialBarChart, StageBars, type SankeyChartProps, type SankeyNode, type SankeyLink, type RadialBarChartProps, type StageBarsProps } from "./components/charts-3.tsx";
export { SettingsModal, EventCalendar, DataGrid, SocialButton, ComposerPanel, ModelPicker, ComposerTool, type SettingsModalProps, type SettingsSection, type EventCalendarProps, type CalendarEvent, type DataGridProps, type DataGridColumn, type SocialButtonProps, type ComposerPanelProps, type ModelPickerProps, type ComposerToolProps } from "./components/blocks.tsx";
export { AgentAvatar, AgentAvatarGroup, AgentCreator, AgentLimitsCard, AgentThinking, formatTokens, AGENT_SHAPES, AGENT_EXPRESSIONS, AGENT_COLORS, type AgentAvatarProps, type AgentAvatarGroupProps, type AgentShape, type AgentExpression, type AgentColor, type AgentProfile, type AgentCreatorProps, type AgentLimitsCardProps, type ContextSegment, type ContextGroup, type PlanLimit, type AgentThinkingProps } from "./ai/crew.tsx";
export { StockCompareCard, Watchlist, MarketSummary, TickerMark, type StockCompareCardProps, type WatchlistProps, type WatchItem, type MarketSummaryProps } from "./ai/markets.tsx";
export { NotificationMatrix, type NotificationMatrixProps, type NotificationGroup, type NotificationEvent, type NotificationChannel, type NotificationValue } from "./components/notification-matrix.tsx";
export { PasswordInput, PasswordStrength, ResendCode, scorePassword, type PasswordInputProps, type PasswordStrengthProps, type ResendCodeProps, type PasswordScore } from "./components/auth.tsx";
export { Sheet, type SheetProps, type SheetDetent } from "./components/sheet.tsx";
export { VoiceOrb, Waveform, AudioMessage, VoiceRecorder, PushToTalk, type VoiceState, type VoiceOrbProps, type WaveformProps, type AudioMessageProps, type VoiceRecorderProps, type PushToTalkProps } from "./ai/voice.tsx";
export { formatDuration } from "./ai/duration.ts";
export { StepMark, WorkIndicator, WorkMark, type WorkIndicatorProps } from "./ai/work.tsx";
export { WritingInPlace, DocumentCanvas, ChangeReview, RunHistory, NeedsYou, type WritingInPlaceProps, type DocumentCanvasProps, type ChangeReviewProps, type ChangeState, type RunEvent, type NeedsYouItem } from "./ai/workspace.tsx";
export { diffWords, type DiffPart } from "./ai/diff.ts";
// The composer that changes shape, and the cards for an assistant's home page.
export { AskComposer, MentionTag, MentionList, IdeaStrip, DropArea, RecordingBar, readLink, type AskComposerProps, type AskExtras, type AskTool, type Mention, type Idea, type DropAreaProps, type RecordingBarProps } from "./ai/ask.tsx";
export { CardBoard, RecentFiles, CallCard, SuggestedTask, TaskPanel, type CardBoardProps, type BoardCard, type RecentFilesProps, type RecentFile, type CallCardProps, type SuggestedTaskProps, type TaskPanelProps, type PanelTask } from "./ai/home.tsx";
// Neev's own brand.
export { NeevIcon, NeevMark, NeevWordmark, NEEV_CHARACTERS, type NeevIconProps, type NeevCharacterKind, type NeevMood } from "./components/brand.tsx";
export { NeevCharacter, type NeevCharacterProps } from "./components/character.tsx";
