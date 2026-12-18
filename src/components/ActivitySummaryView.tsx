import {
  Award,
  BarChart3,
  CheckCircle2,
  Compass,
  FileText,
  Sparkles,
  Star,
} from 'lucide-react';
import type { ActivitySummary } from '../types';
import { ExhibitorLogo } from './ExhibitorLogo';

interface ActivitySummaryViewProps {
  summary: ActivitySummary;
  onOpenExhibitor: (exhibitorId: string) => void;
  onSelectCategoryFilter: (category: string) => void;
  onGoToExhibitors: () => void;
}

export function ActivitySummaryView({
  summary,
  onOpenExhibitor,
  onSelectCategoryFilter,
  onGoToExhibitors,
}: ActivitySummaryViewProps) {
  const visitRatio =
    summary.totalExhibitors > 0
      ? Math.round((summary.visitedCount / summary.totalExhibitors) * 100)
      : 0;
  const favRatio =
    summary.totalExhibitors > 0
      ? Math.round((summary.favoriteCount / summary.totalExhibitors) * 100)
      : 0;

  const hasAnyActivity =
    summary.favoriteCount > 0 ||
    summary.visitedCount > 0 ||
    summary.recordedExhibitorCount > 0;

  return (
    <div className="summary-stack">
      <div className="page-intro">
        <div>
          <h1 className="page-title">活動のまとめ</h1>
          <p className="page-caption">
            記録されたお気に入り・訪問履歴・面談メモと評価から活動を振り返ります。
          </p>
        </div>
      </div>

      {/* 4 Core KPI Cards */}
      <section className="kpi-grid" aria-label="活動サマリー指標">
        <div className="kpi-card">
          <span className="kpi-label">
            <Star size={14} color="var(--fav-500)" />
            お気に入り登録
          </span>
          <span id="kpi-favorite-count" className="kpi-value tabular-nums">
            {summary.favoriteCount}
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink-muted)' }}>
              {' '}
              / {summary.totalExhibitors}社
            </span>
          </span>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill is-fav" style={{ width: `${favRatio}%` }} />
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">
            <CheckCircle2 size={14} color="var(--visit-500)" />
            訪問済み
          </span>
          <span id="kpi-visited-count" className="kpi-value tabular-nums">
            {summary.visitedCount}
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink-muted)' }}>
              {' '}
              / {summary.totalExhibitors}社
            </span>
          </span>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill is-visit" style={{ width: `${visitRatio}%` }} />
          </div>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">
            <Award size={14} color="var(--fav-600)" />
            面談の平均評価
          </span>
          <span id="kpi-average-rating" className="kpi-value tabular-nums">
            {summary.averageRating !== null ? summary.averageRating.toFixed(1) : '—'}
            {summary.averageRating !== null && (
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink-muted)' }}>
                {' '}
                / 5.0
              </span>
            )}
          </span>
          <span className="kpi-sub tabular-nums">
            {summary.ratedCount > 0 ? `${summary.ratedCount}社を評価済み` : 'まだ評価がありません'}
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">
            <FileText size={14} color="var(--brand-600)" />
            記録済み企業
          </span>
          <span id="kpi-recorded-count" className="kpi-value tabular-nums">
            {summary.recordedExhibitorCount}
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink-muted)' }}> 社</span>
          </span>
          <span className="kpi-sub tabular-nums">
            質問回答 {summary.totalAnsweredQuestions}件
          </span>
        </div>
      </section>

      {!hasAnyActivity ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <BarChart3 size={24} />
          </div>
          <h2 className="empty-state-title">まだ活動記録がありません</h2>
          <p className="empty-state-desc">
            気になる出展者をお気に入り登録したり、訪問済みチェックや面談メモを記録すると、カテゴリー別の関心度と活動のハイライトが自動的に集計されます。
          </p>
          <button
            type="button"
            className="action-btn is-primary"
            onClick={onGoToExhibitors}
            style={{ marginTop: 4 }}
          >
            出展者一覧を見る
          </button>
        </div>
      ) : (
        <>
          {/* Category Interest Section */}
          <section className="section-card" aria-labelledby="category-interest-heading">
            <div className="section-card-head">
              <h2 id="category-interest-heading" className="section-card-title">
                <BarChart3 size={16} />
                カテゴリー別の関心度
              </h2>
              <span className="section-card-sub">クリックで該当カテゴリーを絞り込み</span>
            </div>

            <p className="formula-note">
              算出ルール：実際に記録された履歴のみから計算しています（訪問済み 3pt・お気に入り 2pt・メモまたは評価あり 1pt）。記録のないカテゴリーや行動は推測・表示しません。
            </p>

            <div className="interest-list">
              {summary.categoryInterests.map((item) => (
                <button
                  key={item.category}
                  type="button"
                  className="interest-row"
                  onClick={() => onSelectCategoryFilter(item.category)}
                >
                  <div className="interest-row-top">
                    <span className="interest-cat-name">{item.category}</span>
                    <span className="interest-score tabular-nums">
                      関心スコア {item.score}pt（関与 {item.engagedExhibitorCount}/{item.totalExhibitors}社）
                    </span>
                  </div>
                  <div className="progress-track" aria-hidden="true">
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.max(item.relativeRatio, 6)}%` }}
                    />
                  </div>
                  <div className="interest-breakdown tabular-nums">
                    <span>訪問済み: {item.visitedCount}社</span>
                    <span>お気に入り: {item.favoriteCount}社</span>
                    <span>メモ・評価あり: {item.recordedCount}社</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Activity Highlights */}
          <div className="summary-two-col">
            {/* High-Rated Meetings */}
            <section className="section-card" aria-labelledby="highlight-high-rated">
              <div className="section-card-head">
                <h2 id="highlight-high-rated" className="section-card-title">
                  <Sparkles size={16} />
                  活動のハイライト：高評価の面談（★4〜5）
                </h2>
              </div>

              {summary.highRatedMeetings.length === 0 ? (
                <p className="section-card-sub">
                  評価4以上の面談はまだ記録されていません。
                </p>
              ) : (
                <div className="highlight-list">
                  {summary.highRatedMeetings.map(({ exhibitor, record, excerpt }) => (
                    <button
                      key={exhibitor.id}
                      type="button"
                      className="highlight-card"
                      onClick={() => onOpenExhibitor(exhibitor.id)}
                    >
                      <ExhibitorLogo
                        logo={exhibitor.logo}
                        initials={exhibitor.initials}
                        size="sm"
                      />
                      <div className="highlight-body">
                        <p className="highlight-title">{exhibitor.name}</p>
                        <div className="card-meta-line">
                          <span className="status-badge is-rating tabular-nums">
                            <Star size={11} fill="currentColor" />
                            {record.rating}.0
                          </span>
                          {record.isVisited && (
                            <span className="status-badge is-visited">訪問済み</span>
                          )}
                        </div>
                        {excerpt && <p className="highlight-excerpt">{excerpt}</p>}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Recent Notes & Next Visit Candidates */}
            <div className="summary-stack">
              <section className="section-card" aria-labelledby="highlight-notes">
                <div className="section-card-head">
                  <h2 id="highlight-notes" className="section-card-title">
                    <FileText size={16} />
                    最近のメモ・質問回答
                  </h2>
                </div>

                {summary.recentNotes.length === 0 ? (
                  <p className="section-card-sub">
                    事前調査メモ・面談メモ・質問回答の記録はまだありません。
                  </p>
                ) : (
                  <div className="highlight-list">
                    {summary.recentNotes.map(({ exhibitor, excerpt, answeredCount }) => (
                      <button
                        key={exhibitor.id}
                        type="button"
                        className="highlight-card"
                        onClick={() => onOpenExhibitor(exhibitor.id)}
                      >
                        <ExhibitorLogo
                          logo={exhibitor.logo}
                          initials={exhibitor.initials}
                          size="sm"
                        />
                        <div className="highlight-body">
                          <p className="highlight-title">{exhibitor.name}</p>
                          {answeredCount > 0 && (
                            <span className="status-badge is-memo tabular-nums">
                              質問回答 {answeredCount}件
                            </span>
                          )}
                          {excerpt && <p className="highlight-excerpt">{excerpt}</p>}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              <section className="section-card" aria-labelledby="highlight-next-visits">
                <div className="section-card-head">
                  <h2 id="highlight-next-visits" className="section-card-title">
                    <Compass size={16} />
                    お気に入り済み・未訪問の候補
                  </h2>
                  <span className="section-card-sub tabular-nums">
                    {summary.nextVisitCandidates.length}社
                  </span>
                </div>

                {summary.nextVisitCandidates.length === 0 ? (
                  <p className="section-card-sub">
                    お気に入り登録済みで未訪問の出展者はありません。
                  </p>
                ) : (
                  <div className="highlight-list">
                    {summary.nextVisitCandidates.map(({ exhibitor, record }) => (
                      <button
                        key={exhibitor.id}
                        type="button"
                        className="highlight-card"
                        onClick={() => onOpenExhibitor(exhibitor.id)}
                      >
                        <ExhibitorLogo
                          logo={exhibitor.logo}
                          initials={exhibitor.initials}
                          size="sm"
                        />
                        <div className="highlight-body">
                          <p className="highlight-title">{exhibitor.name}</p>
                          <p className="highlight-excerpt">
                            {record.preResearchMemo.trim()
                              ? `事前メモ: ${record.preResearchMemo.trim().slice(0, 70)}`
                              : exhibitor.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
