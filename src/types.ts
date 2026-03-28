export type EventCategory = 'school' | 'work' | 'medical' | 'hobby' | 'other';

export interface FamilyMember {
  id: string;
  name: string;
  color: string;
}

export interface FamilyEvent {
  id: string;
  title: string;
  date: string; // ISO date string "YYYY-MM-DD"
  time?: string; // "HH:mm" optional
  memberId: string;
  category: EventCategory;
  description?: string;
}

export interface AppState {
  members: FamilyMember[];
  events: FamilyEvent[];
}

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  school: '学校',
  work: '仕事',
  medical: '医療',
  hobby: '趣味',
  other: 'その他',
};

export const CATEGORY_ICONS: Record<EventCategory, string> = {
  school: '🏫',
  work: '💼',
  medical: '🏥',
  hobby: '🎨',
  other: '📌',
};

export const DEFAULT_COLORS = [
  '#4A90D9',
  '#E87BAF',
  '#5BAD6F',
  '#F5A623',
  '#9B59B6',
  '#E74C3C',
  '#1ABC9C',
  '#F39C12',
];

export const DEFAULT_MEMBERS: FamilyMember[] = [
  { id: 'member-1', name: 'パパ', color: '#4A90D9' },
  { id: 'member-2', name: 'ママ', color: '#E87BAF' },
  { id: 'member-3', name: '子供1', color: '#5BAD6F' },
  { id: 'member-4', name: '子供2', color: '#F5A623' },
];
