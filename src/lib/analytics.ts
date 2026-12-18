import type {
  ActivitySummary,
  CategoryInterest,
  Exhibitor,
  ExhibitorUserRecord,
  HighlightItem,
} from '../types';
import { hasRecordNotesOrRating } from './storage';

function countAnsweredQuestions(record: ExhibitorUserRecord | undefined): number {
  if (!record) return 0;
  return Object.values(record.questionAnswers).filter((ans) => ans.trim().length > 0).length;
}

function buildExcerpt(record: ExhibitorUserRecord): string | undefined {
  const candidates = [
    record.meetingMemo.trim(),
    record.preResearchMemo.trim(),
    ...Object.values(record.questionAnswers).map((v) => v.trim()),
  ].filter(Boolean);

  if (candidates.length === 0) return undefined;
  const first = candidates[0];
  return first.length > 90 ? `${first.slice(0, 90)}…` : first;
}

/**
 * Computes Activity Summary strictly from explicitly recorded user actions.
 * Never infers unrecorded interests or fabricates data.
 */
export function computeActivitySummary(
  exhibitors: Exhibitor[],
  records: Record<string, ExhibitorUserRecord>
): ActivitySummary {
  let favoriteCount = 0;
  let visitedCount = 0;
  let ratedCount = 0;
  let ratingSum = 0;
  let recordedExhibitorCount = 0;
  let totalAnsweredQuestions = 0;

  const categoryTotals = new Map<string, number>();
  const categoryAcc = new Map<
    string,
    {
      favoriteCount: number;
      visitedCount: number;
      recordedCount: number;
      engagedIds: Set<string>;
    }
  >();

  const highRatedMeetings: HighlightItem[] = [];
  const recentNotes: HighlightItem[] = [];
  const nextVisitCandidates: HighlightItem[] = [];

  for (const exhibitor of exhibitors) {
    for (const category of exhibitor.categories) {
      categoryTotals.set(category, (categoryTotals.get(category) ?? 0) + 1);
      if (!categoryAcc.has(category)) {
        categoryAcc.set(category, {
          favoriteCount: 0,
          visitedCount: 0,
          recordedCount: 0,
          engagedIds: new Set(),
        });
      }
    }

    const record = records[exhibitor.id];
    if (!record) continue;

    const answeredCount = countAnsweredQuestions(record);
    const hasNotesOrRating = hasRecordNotesOrRating(record);
    const isEngaged = record.isFavorite || record.isVisited || hasNotesOrRating;

    if (record.isFavorite) favoriteCount += 1;
    if (record.isVisited) visitedCount += 1;
    if (record.rating !== null) {
      ratedCount += 1;
      ratingSum += record.rating;
    }
    if (hasNotesOrRating) {
      recordedExhibitorCount += 1;
    }
    totalAnsweredQuestions += answeredCount;

    if (isEngaged) {
      for (const category of exhibitor.categories) {
        const entry = categoryAcc.get(category)!;
        if (record.isFavorite) entry.favoriteCount += 1;
        if (record.isVisited) entry.visitedCount += 1;
        if (hasNotesOrRating) entry.recordedCount += 1;
        entry.engagedIds.add(exhibitor.id);
      }
    }

    const excerpt = buildExcerpt(record);
    const item: HighlightItem = {
      exhibitor,
      record,
      excerpt,
      answeredCount,
    };

    if (record.rating !== null && record.rating >= 4) {
      highRatedMeetings.push(item);
    }

    if (excerpt || answeredCount > 0) {
      recentNotes.push(item);
    }

    if (record.isFavorite && !record.isVisited) {
      nextVisitCandidates.push(item);
    }
  }

  // Only include categories that have at least one recorded user action
  const rawInterests: CategoryInterest[] = [];
  for (const [category, stats] of categoryAcc.entries()) {
    const score = stats.favoriteCount * 2 + stats.visitedCount * 3 + stats.recordedCount * 1;
    if (score === 0) continue;
    rawInterests.push({
      category,
      totalExhibitors: categoryTotals.get(category) ?? 0,
      favoriteCount: stats.favoriteCount,
      visitedCount: stats.visitedCount,
      recordedCount: stats.recordedCount,
      engagedExhibitorCount: stats.engagedIds.size,
      score,
      relativeRatio: 0,
    });
  }

  rawInterests.sort(
    (a, b) =>
      b.score - a.score ||
      b.visitedCount - a.visitedCount ||
      b.favoriteCount - a.favoriteCount ||
      a.category.localeCompare(b.category, 'ja')
  );

  const maxScore = rawInterests.length > 0 ? rawInterests[0].score : 0;
  const categoryInterests = rawInterests.map((item) => ({
    ...item,
    relativeRatio: maxScore > 0 ? Math.round((item.score / maxScore) * 100) : 0,
  }));

  highRatedMeetings.sort(
    (a, b) =>
      (b.record.rating ?? 0) - (a.record.rating ?? 0) ||
      (b.record.updatedAt ?? '').localeCompare(a.record.updatedAt ?? '')
  );

  recentNotes.sort((a, b) => (b.record.updatedAt ?? '').localeCompare(a.record.updatedAt ?? ''));

  nextVisitCandidates.sort((a, b) => {
    const aHasPre = a.record.preResearchMemo.trim().length > 0 ? 1 : 0;
    const bHasPre = b.record.preResearchMemo.trim().length > 0 ? 1 : 0;
    if (bHasPre !== aHasPre) return bHasPre - aHasPre;
    return a.exhibitor.name.localeCompare(b.exhibitor.name, 'ja');
  });

  return {
    totalExhibitors: exhibitors.length,
    favoriteCount,
    visitedCount,
    ratedCount,
    averageRating: ratedCount > 0 ? Math.round((ratingSum / ratedCount) * 10) / 10 : null,
    recordedExhibitorCount,
    totalAnsweredQuestions,
    categoryInterests,
    highRatedMeetings: highRatedMeetings.slice(0, 6),
    recentNotes: recentNotes.slice(0, 6),
    nextVisitCandidates: nextVisitCandidates.slice(0, 8),
  };
}
