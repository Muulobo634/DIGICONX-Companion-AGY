import type {
  BackupEnvelope,
  CustomQuestion,
  ExhibitorUserRecord,
  UserState,
} from '../types';

export const STORAGE_KEY = 'digiconx2027:userState:v1';

export function createEmptyRecord(): ExhibitorUserRecord {
  return {
    isFavorite: false,
    isVisited: false,
    visitedAt: null,
    preResearchMemo: '',
    meetingMemo: '',
    questionAnswers: {},
    customQuestions: [],
    rating: null,
    updatedAt: null,
  };
}

export function createEmptyUserState(): UserState {
  return {
    version: 1,
    records: {},
    globalCustomQuestions: [],
    lastModifiedAt: null,
  };
}

export function hasRecordContent(record: ExhibitorUserRecord | undefined): boolean {
  if (!record) return false;
  if (record.isFavorite || record.isVisited || record.rating !== null) return true;
  if (record.preResearchMemo.trim().length > 0) return true;
  if (record.meetingMemo.trim().length > 0) return true;
  if (record.customQuestions.length > 0) return true;
  return Object.values(record.questionAnswers).some((ans) => ans.trim().length > 0);
}

export function hasRecordNotesOrRating(record: ExhibitorUserRecord | undefined): boolean {
  if (!record) return false;
  if (record.rating !== null) return true;
  if (record.preResearchMemo.trim().length > 0) return true;
  if (record.meetingMemo.trim().length > 0) return true;
  return Object.values(record.questionAnswers).some((ans) => ans.trim().length > 0);
}

function sanitizeCustomQuestions(input: unknown): CustomQuestion[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const result: CustomQuestion[] = [];
  for (const item of input) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Record<string, unknown>;
    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : '';
    const text = typeof raw.text === 'string' && raw.text.trim() ? raw.text.trim() : '';
    if (!id || !text || seen.has(id)) continue;
    seen.add(id);
    result.push({
      id,
      text,
      createdAt:
        typeof raw.createdAt === 'string' && raw.createdAt
          ? raw.createdAt
          : new Date().toISOString(),
    });
  }
  return result;
}

function sanitizeRecord(input: unknown): ExhibitorUserRecord | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;

  const questionAnswers: Record<string, string> = {};
  if (raw.questionAnswers && typeof raw.questionAnswers === 'object' && !Array.isArray(raw.questionAnswers)) {
    for (const [k, v] of Object.entries(raw.questionAnswers as Record<string, unknown>)) {
      if (typeof k === 'string' && typeof v === 'string') {
        questionAnswers[k] = v;
      }
    }
  }

  let rating: number | null = null;
  if (typeof raw.rating === 'number' && Number.isInteger(raw.rating) && raw.rating >= 1 && raw.rating <= 5) {
    rating = raw.rating;
  }

  const record: ExhibitorUserRecord = {
    isFavorite: Boolean(raw.isFavorite),
    isVisited: Boolean(raw.isVisited),
    visitedAt: typeof raw.visitedAt === 'string' ? raw.visitedAt : null,
    preResearchMemo: typeof raw.preResearchMemo === 'string' ? raw.preResearchMemo : '',
    meetingMemo: typeof raw.meetingMemo === 'string' ? raw.meetingMemo : '',
    questionAnswers,
    customQuestions: sanitizeCustomQuestions(raw.customQuestions),
    rating,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
  };

  return hasRecordContent(record) ? record : null;
}

export function sanitizeUserState(input: unknown): UserState {
  if (!input || typeof input !== 'object') {
    return createEmptyUserState();
  }
  const raw = input as Record<string, unknown>;
  const records: Record<string, ExhibitorUserRecord> = {};

  if (raw.records && typeof raw.records === 'object' && !Array.isArray(raw.records)) {
    for (const [exhibitorId, value] of Object.entries(raw.records as Record<string, unknown>)) {
      if (!exhibitorId) continue;
      const sanitized = sanitizeRecord(value);
      if (sanitized) {
        records[exhibitorId] = sanitized;
      }
    }
  }

  return {
    version: 1,
    records,
    globalCustomQuestions: sanitizeCustomQuestions(raw.globalCustomQuestions),
    lastModifiedAt: typeof raw.lastModifiedAt === 'string' ? raw.lastModifiedAt : null,
  };
}

export function loadUserState(): { state: UserState; error: string | null } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { state: createEmptyUserState(), error: null };
    }
    const parsed: unknown = JSON.parse(raw);
    return { state: sanitizeUserState(parsed), error: null };
  } catch {
    return {
      state: createEmptyUserState(),
      error: '保存データの読み込みに失敗したため、初期状態で起動しました。バックアップがある場合は復元してください。',
    };
  }
}

export function saveUserState(state: UserState): { ok: boolean; error: string | null } {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'ブラウザーの保存領域に書き込めませんでした。プライベートブラウズ設定や容量をご確認ください。',
    };
  }
}

export function getStorageSizeBytes(state: UserState): number {
  const serialized = JSON.stringify(state);
  return new TextEncoder().encode(serialized).length;
}

export function createBackupEnvelope(state: UserState): BackupEnvelope {
  return {
    app: 'DIGICONX-Companion',
    event: 'TOKYO DIGICONX 2027',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    data: state,
  };
}

export function formatBackupFilename(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const h = pad(date.getHours());
  const min = pad(date.getMinutes());
  return `digiconx2027-backup-${y}${m}${d}-${h}${min}.json`;
}

export interface BackupStats {
  favoriteCount: number;
  visitedCount: number;
  memoCount: number;
  answeredCount: number;
  customQuestionCount: number;
  ratedCount: number;
}

export function summarizeUserState(state: UserState): BackupStats {
  let favoriteCount = 0;
  let visitedCount = 0;
  let memoCount = 0;
  let answeredCount = 0;
  let customQuestionCount = state.globalCustomQuestions.length;
  let ratedCount = 0;

  for (const record of Object.values(state.records)) {
    if (record.isFavorite) favoriteCount += 1;
    if (record.isVisited) visitedCount += 1;
    if (record.preResearchMemo.trim() || record.meetingMemo.trim()) memoCount += 1;
    for (const ans of Object.values(record.questionAnswers)) {
      if (ans.trim()) answeredCount += 1;
    }
    customQuestionCount += record.customQuestions.length;
    if (record.rating !== null) ratedCount += 1;
  }

  return {
    favoriteCount,
    visitedCount,
    memoCount,
    answeredCount,
    customQuestionCount,
    ratedCount,
  };
}

export interface ParsedBackupResult {
  ok: true;
  state: UserState;
  exportedAt: string | null;
  stats: BackupStats;
}

export interface ParsedBackupError {
  ok: false;
  error: string;
}

export function parseBackupJson(jsonText: string): ParsedBackupResult | ParsedBackupError {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'JSONファイルの形式が正しくありません。' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'バックアップデータの構造が正しくありません。' };
  }

  const obj = parsed as Record<string, unknown>;

  // Standard BackupEnvelope format
  if (obj.app === 'DIGICONX-Companion' && obj.data && typeof obj.data === 'object') {
    if (obj.schemaVersion !== 1) {
      return {
        ok: false,
        error: `未対応のバックアップバージョン（v${String(obj.schemaVersion)}）です。`,
      };
    }
    const state = sanitizeUserState(obj.data);
    return {
      ok: true,
      state,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : null,
      stats: summarizeUserState(state),
    };
  }

  // Fallback: direct UserState object
  if (obj.version === 1 && obj.records && typeof obj.records === 'object') {
    const state = sanitizeUserState(obj);
    return {
      ok: true,
      state,
      exportedAt: state.lastModifiedAt,
      stats: summarizeUserState(state),
    };
  }

  return {
    ok: false,
    error: 'DIGICONX-Companionのバックアップファイルではないようです。正しいJSONファイルを選択してください。',
  };
}
