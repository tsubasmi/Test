export interface Participant {
  id: string;
  name: string;
  color: string;
}

export interface DialogueEntry {
  id: string;
  participantId: string;
  content: string;
  timestamp: number;
  type: 'opinion' | 'question' | 'response' | 'insight';
}

export interface Session {
  id: string;
  theme: string;
  description: string;
  participants: Participant[];
  entries: DialogueEntry[];
  status: 'preparing' | 'active' | 'reflecting' | 'completed';
  createdAt: string;
  startedAt?: string;
  endedAt?: string;
  reflection?: SessionReflection;
  timerMinutes: number;
}

export interface SessionReflection {
  summary: string;
  keyInsights: string[];
  participantFeedback: { participantId: string; comment: string }[];
}

export type AppView = 'list' | 'create' | 'facilitation' | 'reflection';

export const ENTRY_TYPE_LABELS: Record<DialogueEntry['type'], string> = {
  opinion: '意見',
  question: '問い',
  response: '応答',
  insight: '気づき',
};

export const ENTRY_TYPE_ICONS: Record<DialogueEntry['type'], string> = {
  opinion: '💬',
  question: '❓',
  response: '↩️',
  insight: '💡',
};

export const DIALOGUE_RULES = [
  '相手の話を最後まで聞く',
  '否定せず、まず受け止める',
  '「なぜ？」を大切にする',
  '正解を求めない',
  '自分の考えを素直に話す',
  '沈黙も大切な時間',
  '人ではなく意見について考える',
  '分からないことは「分からない」と言ってよい',
];

export const PRESET_COLORS = [
  '#4A90D9', '#E74C3C', '#2ECC71', '#F39C12',
  '#9B59B6', '#1ABC9C', '#E67E22', '#3498DB',
  '#E91E63', '#00BCD4', '#8BC34A', '#FF9800',
];

export const SAMPLE_THEMES = [
  '「自由」とは何か？',
  '嘘をつくことは常に悪いことか？',
  '幸せとは何か？',
  '友達と親友の違いは何か？',
  '公平と平等は同じか？',
  'ルールはなぜ必要なのか？',
  '「普通」とは何か？',
  '人はなぜ学ぶのか？',
];
