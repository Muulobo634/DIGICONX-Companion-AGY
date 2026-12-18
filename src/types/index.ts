/**
 * Data contract matching exhibitors.schema.json (Draft 2020-12).
 * Provided exhibitor records are treated strictly as read-only.
 */
export type LogoVariant =
  | 'logo-purple'
  | 'logo-blue'
  | 'logo-green'
  | 'logo-orange'
  | 'logo-teal'
  | 'logo-pink'
  | `logo-${string}`;

export interface Exhibitor {
  id: string;
  name: string;
  categories: string[];
  description: string;
  website?: string;
  initials: string;
  logo: LogoVariant;
  tags: string[];
  fullDescription: string;
}

export interface QuestionItem {
  id: string;
  text: string;
  isDefault: boolean;
  scope: 'default' | 'global' | 'exhibitor';
  createdAt?: string;
}

export interface CustomQuestion {
  id: string;
  text: string;
  createdAt: string;
}

export interface ExhibitorUserRecord {
  isFavorite: boolean;
  isVisited: boolean;
  visitedAt: string | null;
  preResearchMemo: string;
  meetingMemo: string;
  /** Map of questionId -> user's answer text */
  questionAnswers: Record<string, string>;
  /** Custom questions created specifically for this exhibitor */
  customQuestions: CustomQuestion[];
  /** 1..5 rating, or null when unrated */
  rating: number | null;
  updatedAt: string | null;
}

export interface UserState {
  version: 1;
  records: Record<string, ExhibitorUserRecord>;
  /** Custom questions added by the user to appear across all exhibitors */
  globalCustomQuestions: CustomQuestion[];
  lastModifiedAt: string | null;
}

export interface BackupEnvelope {
  app: 'DIGICONX-Companion';
  event: 'TOKYO DIGICONX 2027';
  schemaVersion: 1;
  exportedAt: string;
  data: UserState;
}

export type SortOption = 'default' | 'name' | 'rating' | 'updated';

export interface FilterState {
  nameQuery: string;
  keywordQuery: string;
  selectedCategories: string[];
  onlyFavorites: boolean;
  onlyVisited: boolean;
  sortBy: SortOption;
}

export type ActiveTab = 'exhibitors' | 'summary' | 'data';

export interface CategoryInterest {
  category: string;
  totalExhibitors: number;
  favoriteCount: number;
  visitedCount: number;
  recordedCount: number;
  engagedExhibitorCount: number;
  /** Transparent score = favoriteCount*2 + visitedCount*3 + recordedCount*1 */
  score: number;
  /** Percentage relative to the highest-scoring category (0..100) */
  relativeRatio: number;
}

export interface HighlightItem {
  exhibitor: Exhibitor;
  record: ExhibitorUserRecord;
  excerpt?: string;
  answeredCount: number;
}

export interface ActivitySummary {
  totalExhibitors: number;
  favoriteCount: number;
  visitedCount: number;
  ratedCount: number;
  averageRating: number | null;
  recordedExhibitorCount: number;
  totalAnsweredQuestions: number;
  categoryInterests: CategoryInterest[];
  highRatedMeetings: HighlightItem[];
  recentNotes: HighlightItem[];
  nextVisitCandidates: HighlightItem[];
}

export interface BoothInfo {
  booth: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface StageHighlight {
  date: string;
  time: string;
  title: string;
  speaker: string;
  note?: string;
}

export interface LatestEventInfo {
  lastVerifiedDate: string;
  officialSiteUrl: string;
  officialExhibitorsStatus: {
    state: 'active' | 'temporarily_unavailable';
    checkedAt: string;
    note: string;
  };
  eventMeta: {
    officialTitle: string;
    dates: string;
    hours: string;
    venue: string;
    address: string;
    access: string;
    venueNotice: string;
    admission: string;
    expectedExhibitors: string;
    organizer: string;
    ambassadors: Array<{ name: string; role: string }>;
  };
  boothNumbers: Record<string, BoothInfo>;
  stageHighlights: StageHighlight[];
  specialFeatures: string[];
  awardNominees2026: string[];
}
