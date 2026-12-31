export type ConciergeMode = 'single' | 'thread' | 'refine';

export type LanguageChoice = 'auto' | 'id' | 'en';

export type TopicCategory = 'umum' | 'muamalah' | 'ibadah' | 'akhlak' | 'sosial';

export type ActiveView = 'konsultasi' | 'tinjau-draf' | 'sdgs' | 'prinsip' | 'panduan';

export interface ConciergeHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

export type MessageSentiment = 'Santun' | 'Persuasif' | 'Empatik' | 'Netral' | 'Hati-hati';

export interface ConciergeResponseData {
  posts: string[];
  pillarsApplied: string[];
  needsScholarlyReferral: boolean;
  clarifyingQuestion: string | null;
  adabNote: string;
  detectedLanguage: string;
  messageSentiment: MessageSentiment;
  sentimentSummary: string;
}

export interface ConversationTurn {
  id: string;
  timestamp: string;
  mode: ConciergeMode;
  category: TopicCategory;
  replyHandle?: string;
  userPrompt: string;
  response?: ConciergeResponseData;
  error?: string;
  isLoading?: boolean;
}

export interface ScenarioPrompt {
  id: string;
  category: string;
  topicCategory: TopicCategory;
  title: string;
  prompt: string;
  handle: string;
  mode: ConciergeMode;
}

export type AssistantFocusMode = 'umum' | 'strategi' | 'adab' | 'draf';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  focusMode?: AssistantFocusMode;
  isStreaming?: boolean;
  error?: string;
}

export interface AssistantWorkspaceContext {
  activeView: ActiveView;
  mode: ConciergeMode;
  category: TopicCategory;
  language: LanguageChoice;
  selectedPostText: string | null;
  latestUserPrompt: string | null;
}

export type SdgImpactLevel = 'Awal' | 'Terarah' | 'Berdaya Tinggi';

export interface SdgMatchItem {
  number: number;
  relevanceReason: string;
  suggestedAction: string;
}

export interface SdgAnalysisResult {
  impactLevel: SdgImpactLevel;
  impactSummary: string;
  kaffahAlignment: string;
  relevantSdgs: SdgMatchItem[];
  improvementSteps: string[];
  mastodonDraft: string;
  threadOutline: string[];
}


