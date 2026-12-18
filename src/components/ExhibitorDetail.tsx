import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  MapPin,
  MessageSquareText,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { DEFAULT_QUESTIONS } from '../constants/questions';
import { formatWebsiteDomain } from '../lib/exhibitors';
import type { BoothInfo, CustomQuestion, Exhibitor, ExhibitorUserRecord, QuestionItem } from '../types';
import { ExhibitorLogo } from './ExhibitorLogo';

interface ExhibitorDetailProps {
  exhibitor: Exhibitor;
  record: ExhibitorUserRecord;
  boothInfo?: BoothInfo;
  globalCustomQuestions: CustomQuestion[];
  onBack: () => void;
  onToggleFavorite: () => void;
  onToggleVisited: () => void;
  onChangePreResearchMemo: (text: string) => void;
  onChangeMeetingMemo: (text: string) => void;
  onChangeQuestionAnswer: (questionId: string, answer: string) => void;
  onChangeRating: (rating: number | null) => void;
  onAddCustomQuestion: (text: string, scope: 'exhibitor' | 'global') => void;
  onDeleteCustomQuestion: (questionId: string, scope: 'exhibitor' | 'global') => void;
}

type DetailMobileTab = 'info' | 'meeting';

function formatTimestamp(iso: string | null): string {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleString('ja-JP', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function ExhibitorDetail({
  exhibitor,
  record,
  boothInfo,
  globalCustomQuestions,
  onBack,
  onToggleFavorite,
  onToggleVisited,
  onChangePreResearchMemo,
  onChangeMeetingMemo,
  onChangeQuestionAnswer,
  onChangeRating,
  onAddCustomQuestion,
  onDeleteCustomQuestion,
}: ExhibitorDetailProps) {
  const [mobileTab, setMobileTab] = useState<DetailMobileTab>('info');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionScope, setNewQuestionScope] = useState<'exhibitor' | 'global'>('exhibitor');

  const allQuestions: QuestionItem[] = useMemo(() => {
    const globals: QuestionItem[] = globalCustomQuestions.map((q) => ({
      id: q.id,
      text: q.text,
      isDefault: false,
      scope: 'global',
      createdAt: q.createdAt,
    }));
    const localOnes: QuestionItem[] = record.customQuestions.map((q) => ({
      id: q.id,
      text: q.text,
      isDefault: false,
      scope: 'exhibitor',
      createdAt: q.createdAt,
    }));
    return [...DEFAULT_QUESTIONS, ...globals, ...localOnes];
  }, [globalCustomQuestions, record.customQuestions]);

  const answeredCount = useMemo(
    () => allQuestions.filter((q) => (record.questionAnswers[q.id] ?? '').trim().length > 0).length,
    [allQuestions, record.questionAnswers]
  );

  const hasDistinctFullDescription =
    exhibitor.fullDescription.trim() !== exhibitor.description.trim();

  const handleAddQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;
    onAddCustomQuestion(newQuestionText, newQuestionScope);
    setNewQuestionText('');
  };

  return (
    <div className="detail-page">
      <div className="detail-topbar">
        <button id="detail-back-btn" type="button" className="back-btn" onClick={onBack}>
          <ArrowLeft size={16} />
          出展者一覧へ戻る
        </button>

        {record.updatedAt && (
          <span className="autosave-pill tabular-nums" aria-live="polite">
            <Check size={13} />
            自動保存済み ({formatTimestamp(record.updatedAt)})
          </span>
        )}
      </div>

      {/* Hero Identity Card */}
      <section className="detail-hero-card" aria-label="出展者基本情報">
        <div className="detail-hero-top">
          <ExhibitorLogo logo={exhibitor.logo} initials={exhibitor.initials} size="lg" />
          <div className="card-title-block">
            <h1 className="detail-company-name">{exhibitor.name}</h1>
            <div className="card-meta-line" style={{ marginTop: 6 }}>
              <span className="exhibitor-id-code">ID: {exhibitor.id}</span>
              {boothInfo && (
                <span className="status-badge is-booth">
                  <MapPin size={11} />
                  小間番号: {boothInfo.booth}
                </span>
              )}
              {record.isFavorite && (
                <span className="status-badge is-rating">
                  <Star size={11} fill="currentColor" />
                  お気に入り
                </span>
              )}
              {record.isVisited && (
                <span className="status-badge is-visited">
                  <CheckCircle2 size={11} />
                  訪問済み{record.visitedAt ? ` (${formatTimestamp(record.visitedAt)})` : ''}
                </span>
              )}
            </div>
          </div>

          <div className="detail-desktop-actions">
            <button
              id="detail-desktop-fav-btn"
              type="button"
              className={`action-btn ${record.isFavorite ? 'is-fav' : ''}`}
              aria-pressed={record.isFavorite}
              onClick={onToggleFavorite}
            >
              <Star size={16} fill={record.isFavorite ? 'currentColor' : 'none'} />
              {record.isFavorite ? 'お気に入り済み' : 'お気に入り'}
            </button>
            <button
              id="detail-desktop-visit-btn"
              type="button"
              className={`action-btn ${record.isVisited ? 'is-visit' : ''}`}
              aria-pressed={record.isVisited}
              onClick={onToggleVisited}
            >
              <CheckCircle2 size={16} />
              {record.isVisited ? '訪問済み' : '訪問済みにする'}
            </button>
          </div>
        </div>

        <div className="badge-list" aria-label="カテゴリー一覧">
          {exhibitor.categories.map((cat) => (
            <span key={cat} className="category-badge">
              {cat}
            </span>
          ))}
        </div>

        <div className="detail-links-row">
          {exhibitor.website ? (
            <a
              href={exhibitor.website}
              target="_blank"
              rel="noopener noreferrer"
              className="website-link-btn"
            >
              <ExternalLink size={14} />
              <span className="website-link-text">
                公式Webサイト ({formatWebsiteDomain(exhibitor.website)})
              </span>
            </a>
          ) : (
            <p className="section-card-sub">公式Webサイトの登録はありません</p>
          )}

          {boothInfo && (
            <a
              href={boothInfo.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="booth-source-link"
            >
              <MapPin size={13} />
              出展告知・小間情報（{boothInfo.sourceLabel}）
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      </section>

      {/* Mobile Segmented Switcher */}
      <div className="detail-segment-bar" role="tablist" aria-label="詳細画面のセクション切替">
        <button
          id="detail-tab-info"
          type="button"
          role="tab"
          aria-selected={mobileTab === 'info'}
          className={`segment-btn ${mobileTab === 'info' ? 'is-active' : ''}`}
          onClick={() => setMobileTab('info')}
        >
          <BookOpen size={15} />
          企業情報・事前調査
        </button>
        <button
          id="detail-tab-meeting"
          type="button"
          role="tab"
          aria-selected={mobileTab === 'meeting'}
          className={`segment-btn ${mobileTab === 'meeting' ? 'is-active' : ''}`}
          onClick={() => setMobileTab('meeting')}
        >
          <MessageSquareText size={15} />
          面談記録・質問
          {record.rating !== null && <span className="tabular-nums">★{record.rating}</span>}
        </button>
      </div>

      {/* Main Responsive 2-Column Workspace */}
      <div className="detail-columns">
        {/* Left Column: Official Details & Pre-research Memo */}
        <div className={`detail-column ${mobileTab !== 'info' ? 'is-hidden-mobile' : ''}`}>
          <section className="section-card" aria-labelledby="detail-desc-heading">
            <div className="section-card-head">
              <h2 id="detail-desc-heading" className="section-card-title">
                <BookOpen size={16} />
                詳細説明・関連タグ
              </h2>
            </div>

            {hasDistinctFullDescription && (
              <p className="detail-prose-muted">{exhibitor.description}</p>
            )}
            <p className="detail-prose">{exhibitor.fullDescription}</p>

            <div>
              <span className="filter-label" style={{ marginBottom: 6 }}>
                関連タグ
              </span>
              {exhibitor.tags.length > 0 ? (
                <div className="badge-list">
                  {exhibitor.tags.map((tag) => (
                    <span key={tag} className="tag-pill">
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="section-card-sub">この出展者には関連タグの登録がありません。</p>
              )}
            </div>
          </section>

          <section className="section-card" aria-labelledby="pre-research-heading">
            <div className="section-card-head">
              <h2 id="pre-research-heading" className="section-card-title">
                <ClipboardList size={16} />
                事前調査メモ
              </h2>
              <span className="section-card-sub">入力内容は自動保存されます</span>
            </div>
            <label htmlFor="pre-research-textarea" className="sr-only">
              事前調査メモ
            </label>
            <textarea
              id="pre-research-textarea"
              className="memo-textarea"
              placeholder="イベント前の下調べ、気になる製品・事例、当日確認したいポイントなどを記録..."
              value={record.preResearchMemo}
              onChange={(e) => onChangePreResearchMemo(e.target.value)}
            />
          </section>
        </div>

        {/* Right Column: Rating, Meeting Memo, and Interview Questions */}
        <div className={`detail-column ${mobileTab !== 'meeting' ? 'is-hidden-mobile' : ''}`}>
          {/* 5-Stage Rating */}
          <section className="section-card" aria-labelledby="meeting-rating-heading">
            <div className="section-card-head">
              <h2 id="meeting-rating-heading" className="section-card-title">
                <Star size={16} />
                面談評価（5段階）
              </h2>
              {record.rating !== null && (
                <button
                  type="button"
                  className="text-action-btn"
                  onClick={() => onChangeRating(null)}
                >
                  評価を解除
                </button>
              )}
            </div>

            <div className="rating-row">
              <div className="star-group" role="radiogroup" aria-label="面談の5段階評価">
                {[1, 2, 3, 4, 5].map((value) => {
                  const isFilled = record.rating !== null && value <= record.rating;
                  const isSelected = record.rating === value;
                  return (
                    <button
                      key={value}
                      id={`rating-star-${value}`}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-label={`${value}点（5段階中）`}
                      className={`star-btn ${isFilled ? 'is-filled' : ''}`}
                      onClick={() => onChangeRating(isSelected ? null : value)}
                    >
                      <Star size={26} fill={isFilled ? 'currentColor' : 'none'} />
                    </button>
                  );
                })}
              </div>

              <span className="rating-status tabular-nums">
                {record.rating !== null ? `${record.rating} / 5` : '未評価'}
              </span>
            </div>
          </section>

          {/* Meeting Memo */}
          <section className="section-card" aria-labelledby="meeting-memo-heading">
            <div className="section-card-head">
              <h2 id="meeting-memo-heading" className="section-card-title">
                <MessageSquareText size={16} />
                面談メモ
              </h2>
              <span className="section-card-sub">気づき・次のアクションなど</span>
            </div>
            <label htmlFor="meeting-memo-textarea" className="sr-only">
              面談メモ
            </label>
            <textarea
              id="meeting-memo-textarea"
              className="memo-textarea"
              placeholder="会場で話した内容、担当者のお名前、デモの感想、次のアクションなどを自由に記録..."
              value={record.meetingMemo}
              onChange={(e) => onChangeMeetingMemo(e.target.value)}
            />
          </section>

          {/* Interview Questions Manager */}
          <section className="section-card" aria-labelledby="questions-heading">
            <div className="section-card-head">
              <h2 id="questions-heading" className="section-card-title">
                面談質問管理
              </h2>
              <span className="section-card-sub tabular-nums">
                回答済み {answeredCount} / {allQuestions.length}件
              </span>
            </div>

            <div className="question-list">
              {allQuestions.map((question, index) => (
                <div key={question.id} className="question-item">
                  <div className="question-item-head">
                    <label htmlFor={`answer-${question.id}`} className="question-label">
                      <span className="question-num tabular-nums">Q{index + 1}</span>
                      <span>{question.text}</span>
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      {question.scope === 'global' && (
                        <span className="question-scope-tag">全社共通</span>
                      )}
                      {question.scope === 'exhibitor' && (
                        <span className="question-scope-tag">この企業のみ</span>
                      )}
                      {!question.isDefault && (
                        <button
                          type="button"
                          className="icon-delete-btn"
                          aria-label={`質問「${question.text}」を削除`}
                          title="この独自質問を削除"
                          onClick={() =>
                            onDeleteCustomQuestion(
                              question.id,
                              question.scope === 'global' ? 'global' : 'exhibitor'
                            )
                          }
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    id={`answer-${question.id}`}
                    className="memo-textarea is-compact"
                    placeholder="回答やヒアリング内容を記入..."
                    value={record.questionAnswers[question.id] ?? ''}
                    onChange={(e) => onChangeQuestionAnswer(question.id, e.target.value)}
                  />
                </div>
              ))}
            </div>

            <form className="add-question-box" onSubmit={handleAddQuestionSubmit}>
              <label htmlFor="custom-question-input" className="filter-label">
                <Plus size={14} />
                独自の質問を追加
              </label>
              <input
                id="custom-question-input"
                type="text"
                className="add-question-input"
                placeholder="例: 導入時の最小構成や費用感はどのくらいですか？"
                value={newQuestionText}
                onChange={(e) => setNewQuestionText(e.target.value)}
              />
              <div className="add-question-controls">
                <div className="scope-radio-group" role="radiogroup" aria-label="質問の追加先">
                  <label className="scope-radio-label">
                    <input
                      type="radio"
                      name="question-scope"
                      value="exhibitor"
                      checked={newQuestionScope === 'exhibitor'}
                      onChange={() => setNewQuestionScope('exhibitor')}
                    />
                    この企業のみ
                  </label>
                  <label className="scope-radio-label">
                    <input
                      type="radio"
                      name="question-scope"
                      value="global"
                      checked={newQuestionScope === 'global'}
                      onChange={() => setNewQuestionScope('global')}
                    />
                    全出展者共通
                  </label>
                </div>

                <button
                  id="add-custom-question-btn"
                  type="submit"
                  className="action-btn is-primary"
                  style={{ height: 38, padding: '0 14px' }}
                  disabled={!newQuestionText.trim()}
                >
                  <Plus size={15} />
                  質問を追加
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>

      {/* Mobile One-Handed Sticky Action Bar */}
      <div className="detail-mobile-actionbar" aria-label="クイック操作">
        <button
          id="detail-mobile-fav-btn"
          type="button"
          className={`action-btn ${record.isFavorite ? 'is-fav' : ''}`}
          aria-pressed={record.isFavorite}
          onClick={onToggleFavorite}
        >
          <Star size={16} fill={record.isFavorite ? 'currentColor' : 'none'} />
          {record.isFavorite ? 'お気に入り済み' : 'お気に入り'}
        </button>
        <button
          id="detail-mobile-visit-btn"
          type="button"
          className={`action-btn ${record.isVisited ? 'is-visit' : ''}`}
          aria-pressed={record.isVisited}
          onClick={onToggleVisited}
        >
          <CheckCircle2 size={16} />
          {record.isVisited ? '訪問済み' : '訪問済みにする'}
        </button>
      </div>
    </div>
  );
}
