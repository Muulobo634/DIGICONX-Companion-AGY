import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { computeActivitySummary } from '../analytics';
import { extractCategories, isValidExhibitor } from '../exhibitors';
import { filterAndSortExhibitors } from '../filters';
import {
  createBackupEnvelope,
  createEmptyRecord,
  createEmptyUserState,
  parseBackupJson,
} from '../storage';
import type {
  Exhibitor,
  ExhibitorUserRecord,
  FilterState,
  LatestEventInfo,
  UserState,
} from '../../types';

const exhibitorsPath = path.resolve(process.cwd(), 'public/data/exhibitors.json');
const exhibitors: Exhibitor[] = JSON.parse(fs.readFileSync(exhibitorsPath, 'utf-8'));

const latestInfoPath = path.resolve(process.cwd(), 'public/data/latest-info.json');
const latestInfo: LatestEventInfo = JSON.parse(fs.readFileSync(latestInfoPath, 'utf-8'));

const baseFilter: FilterState = {
  nameQuery: '',
  keywordQuery: '',
  selectedCategories: [],
  onlyFavorites: false,
  onlyVisited: false,
  sortBy: 'default',
};

describe('Exhibitor dataset integrity', () => {
  it('validates all 59 exhibitors (original 57 + 2 verified Dec 2026 additions)', () => {
    expect(exhibitors).toHaveLength(59);
    for (const item of exhibitors) {
      expect(isValidExhibitor(item)).toBe(true);
    }
  });

  it('extracts all 12 distinct categories sorted by frequency', () => {
    const categories = extractCategories(exhibitors);
    expect(categories).toHaveLength(12);
    expect(categories[0]).toEqual({ name: 'AI', count: 34 });
  });

  it('ensures every boothNumbers entry in latest-info.json maps to an existing exhibitor', () => {
    const ids = new Set(exhibitors.map((e) => e.id));
    expect(Object.keys(latestInfo.boothNumbers)).toHaveLength(7);
    for (const id of Object.keys(latestInfo.boothNumbers)) {
      expect(ids.has(id)).toBe(true);
    }
  });
});

describe('Combinable search and filtering', () => {
  const records: Record<string, ExhibitorUserRecord> = {
    'active-ritech': {
      ...createEmptyRecord(),
      isFavorite: true,
      isVisited: true,
      rating: 5,
      updatedAt: '2027-01-13T11:00:00.000Z',
    },
    episotech: {
      ...createEmptyRecord(),
      isFavorite: true,
      isVisited: false,
      rating: 4,
      updatedAt: '2027-01-13T10:00:00.000Z',
    },
    euphonic: {
      ...createEmptyRecord(),
      isFavorite: false,
      isVisited: true,
      rating: 3,
      updatedAt: '2027-01-13T12:00:00.000Z',
    },
  };

  it('filters by exhibitor name with NFKC full-width normalization', () => {
    const res = filterAndSortExhibitors(exhibitors, records, {
      ...baseFilter,
      nameQuery: 'ＭｅｔＡＩ',
    });
    expect(res.map((e) => e.id)).toEqual(['metai']);
  });

  it('filters by keyword across tags and fullDescription', () => {
    const res = filterAndSortExhibitors(exhibitors, records, {
      ...baseFilter,
      keywordQuery: 'スマートグラス 手順書',
    });
    expect(res.map((e) => e.id)).toEqual(['episotech']);
  });

  it('filters by verified booth number in keyword search', () => {
    const res = filterAndSortExhibitors(
      exhibitors,
      records,
      {
        ...baseFilter,
        keywordQuery: 'テ-E02',
      },
      latestInfo.boothNumbers
    );
    expect(res.map((e) => e.id)).toEqual(['episotech']);

    const droneRes = filterAndSortExhibitors(
      exhibitors,
      records,
      {
        ...baseFilter,
        keywordQuery: 'ab14',
      },
      latestInfo.boothNumbers
    );
    expect(droneRes.map((e) => e.id)).toEqual(['irobotics']);
  });

  it('combines name, keyword, category, favorite, and visited filters simultaneously', () => {
    const res = filterAndSortExhibitors(exhibitors, records, {
      nameQuery: 'アクティブ',
      keywordQuery: '3DGS',
      selectedCategories: ['XR'],
      onlyFavorites: true,
      onlyVisited: true,
      sortBy: 'default',
    });
    expect(res.map((e) => e.id)).toEqual(['active-ritech']);
  });

  it('returns empty array when combined conditions conflict', () => {
    const res = filterAndSortExhibitors(exhibitors, records, {
      ...baseFilter,
      selectedCategories: ['XR'],
      onlyFavorites: true,
      onlyVisited: true,
      nameQuery: 'エピソテック', // favorite but not visited
    });
    expect(res).toHaveLength(0);
  });

  it('sorts by rating descending', () => {
    const res = filterAndSortExhibitors(exhibitors, records, {
      ...baseFilter,
      onlyFavorites: true,
      sortBy: 'rating',
    });
    expect(res.map((e) => e.id)).toEqual(['active-ritech', 'episotech']);
  });
});

describe('Activity summary and strictly recorded category interest', () => {
  it('returns zero counts and no inferred categories when nothing is recorded', () => {
    const summary = computeActivitySummary(exhibitors, {});
    expect(summary.favoriteCount).toBe(0);
    expect(summary.visitedCount).toBe(0);
    expect(summary.averageRating).toBeNull();
    expect(summary.categoryInterests).toHaveLength(0);
    expect(summary.highRatedMeetings).toHaveLength(0);
  });

  it('computes exact KPIs, average rating, and transparent category interest', () => {
    const records: Record<string, ExhibitorUserRecord> = {
      episotech: {
        ...createEmptyRecord(),
        isFavorite: true,
        isVisited: true,
        rating: 5,
        meetingMemo: 'スマートグラスの手順書デモが優秀だった',
        questionAnswers: { 'default-q1': '現場の熟練技術継承' },
        updatedAt: '2027-01-13T13:00:00.000Z',
      },
      'virtual-kurayoshi': {
        ...createEmptyRecord(),
        isFavorite: true,
        isVisited: false,
        rating: 4,
        preResearchMemo: 'VRChat事例を確認したい',
        updatedAt: '2027-01-13T11:00:00.000Z',
      },
    };

    const summary = computeActivitySummary(exhibitors, records);
    expect(summary.favoriteCount).toBe(2);
    expect(summary.visitedCount).toBe(1);
    expect(summary.ratedCount).toBe(2);
    expect(summary.averageRating).toBe(4.5);
    expect(summary.totalAnsweredQuestions).toBe(1);

    // episotech belongs to XR, AI: visited(3) + fav(2) + recorded(1) = 6pt each
    const aiInterest = summary.categoryInterests.find((c) => c.category === 'AI');
    expect(aiInterest).toBeDefined();
    expect(aiInterest?.score).toBe(6);
    expect(aiInterest?.visitedCount).toBe(1);
    expect(aiInterest?.favoriteCount).toBe(1);

    // Unengaged categories (e.g., 音楽) must NOT appear
    expect(summary.categoryInterests.find((c) => c.category === '音楽')).toBeUndefined();

    // Favorite but unvisited highlight
    expect(summary.nextVisitCandidates.map((h) => h.exhibitor.id)).toEqual(['virtual-kurayoshi']);
  });
});

describe('Backup JSON export and import validation', () => {
  it('round-trips valid backup envelope accurately', () => {
    const state: UserState = {
      ...createEmptyUserState(),
      globalCustomQuestions: [
        { id: 'global-q-1', text: 'PoCの期間はどのくらいですか？', createdAt: '2027-01-10T00:00:00.000Z' },
      ],
      records: {
        episotech: {
          ...createEmptyRecord(),
          isFavorite: true,
          preResearchMemo: '動画から手順書生成',
          rating: 5,
        },
      },
    };

    const envelope = createBackupEnvelope(state);
    const parsed = parseBackupJson(JSON.stringify(envelope));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.stats.favoriteCount).toBe(1);
      expect(parsed.stats.customQuestionCount).toBe(1);
      expect(parsed.stats.ratedCount).toBe(1);
      expect(parsed.state.records.episotech?.preResearchMemo).toBe('動画から手順書生成');
    }
  });

  it('rejects malformed or non-companion JSON safely', () => {
    expect(parseBackupJson('{invalid json').ok).toBe(false);
    expect(parseBackupJson(JSON.stringify({ hello: 'world' })).ok).toBe(false);
  });
});
