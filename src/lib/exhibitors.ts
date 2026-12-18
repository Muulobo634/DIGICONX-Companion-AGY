import type { Exhibitor, LatestEventInfo } from '../types';

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => isNonEmptyString(item));
}

export function isValidExhibitor(value: unknown): value is Exhibitor {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;

  if (
    !isNonEmptyString(record.id) ||
    !isNonEmptyString(record.name) ||
    !isNonEmptyString(record.description) ||
    !isNonEmptyString(record.initials) ||
    !isNonEmptyString(record.logo) ||
    !isNonEmptyString(record.fullDescription)
  ) {
    return false;
  }

  if (!isStringArray(record.categories) || record.categories.length === 0) {
    return false;
  }

  if (!isStringArray(record.tags)) {
    return false;
  }

  if (record.website !== undefined && typeof record.website !== 'string') {
    return false;
  }

  return true;
}

export async function fetchExhibitors(): Promise<Exhibitor[]> {
  const url = `${import.meta.env.BASE_URL}data/exhibitors.json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`出展者データの読み込みに失敗しました (HTTP ${response.status})`);
  }

  const raw: unknown = await response.json();
  if (!Array.isArray(raw)) {
    throw new Error('出展者データの形式が不正です（配列ではありません）');
  }

  const invalidCount = raw.filter((item) => !isValidExhibitor(item)).length;
  if (invalidCount > 0) {
    throw new Error(`スキーマに適合しない出展者データが ${invalidCount} 件見つかりました`);
  }

  return raw as Exhibitor[];
}

export async function fetchLatestEventInfo(): Promise<LatestEventInfo | null> {
  try {
    const url = `${import.meta.env.BASE_URL}data/latest-info.json`;
    const response = await fetch(url);
    if (!response.ok) return null;
    const raw: unknown = await response.json();
    if (!raw || typeof raw !== 'object') return null;
    return raw as LatestEventInfo;
  } catch {
    return null;
  }
}

export interface CategoryMeta {
  name: string;
  count: number;
}

export function extractCategories(exhibitors: Exhibitor[]): CategoryMeta[] {
  const counts = new Map<string, number>();
  for (const exhibitor of exhibitors) {
    for (const category of exhibitor.categories) {
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ja'));
}

export function formatWebsiteDomain(url?: string): string {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
