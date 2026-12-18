import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  HardDrive,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  createBackupEnvelope,
  formatBackupFilename,
  getStorageSizeBytes,
  parseBackupJson,
  summarizeUserState,
  type ParsedBackupResult,
} from '../lib/storage';
import type { UserState } from '../types';

interface DataManagementViewProps {
  userState: UserState;
  onReplaceUserState: (nextState: UserState) => void;
  onResetAllData: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function DataManagementView({
  userState,
  onReplaceUserState,
  onResetAllData,
}: DataManagementViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingImport, setPendingImport] = useState<ParsedBackupResult | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const stats = summarizeUserState(userState);
  const storageBytes = getStorageSizeBytes(userState);

  const handleExportBackup = () => {
    const envelope = createBackupEnvelope(userState);
    const json = JSON.stringify(envelope, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = formatBackupFilename();
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setFeedback({
      type: 'success',
      message: 'バックアップファイル（JSON）を書き出しました。大切な記録の保管にご利用ください。',
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFeedback(null);
    setPendingImport(null);
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseBackupJson(text);
      if (!result.ok) {
        setFeedback({ type: 'error', message: result.error });
      } else {
        setPendingImport(result);
      }
    } catch {
      setFeedback({ type: 'error', message: 'ファイルの読み込みに失敗しました。' });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleApplyImport = () => {
    if (!pendingImport) return;
    onReplaceUserState(pendingImport.state);
    setPendingImport(null);
    setFeedback({
      type: 'success',
      message: 'バックアップからデータを復元しました。',
    });
  };

  const handleConfirmReset = () => {
    onResetAllData();
    setConfirmReset(false);
    setPendingImport(null);
    setFeedback({
      type: 'success',
      message: 'すべての個人記録を初期化しました。',
    });
  };

  return (
    <div className="data-stack">
      <div className="page-intro">
        <div>
          <h1 className="page-title">データ保存・バックアップ</h1>
          <p className="page-caption">
            ブラウザー内への保存状況の確認と、JSONファイルによるバックアップ・復元を行えます。
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`feedback-banner ${feedback.type === 'success' ? 'is-success' : 'is-error'}`}
          role="status"
        >
          {feedback.type === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Privacy & Local Storage Overview */}
      <section className="section-card" aria-labelledby="storage-overview-heading">
        <div className="section-card-head">
          <h2 id="storage-overview-heading" className="section-card-title">
            <HardDrive size={16} />
            現在の保存状況（ブラウザー内保存）
          </h2>
          <span className="section-card-sub tabular-nums">
            データサイズ: 約 {formatBytes(storageBytes)}
          </span>
        </div>

        <div className="info-box">
          <ShieldCheck size={18} color="var(--visit-600)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>アカウント登録不要・外部送信なし：</strong>
            お気に入り、訪問済み、メモ、質問と回答、評価はすべてお使いのブラウザー（localStorage）にのみ自動保存されます。外部サーバーへデータが送信されることはありません。
          </div>
        </div>

        <div className="stats-mini-grid">
          <div className="stat-mini-box">
            <span className="stat-mini-label">お気に入り</span>
            <span className="stat-mini-val tabular-nums">{stats.favoriteCount}</span>
          </div>
          <div className="stat-mini-box">
            <span className="stat-mini-label">訪問済み</span>
            <span className="stat-mini-val tabular-nums">{stats.visitedCount}</span>
          </div>
          <div className="stat-mini-box">
            <span className="stat-mini-label">メモ記入企業</span>
            <span className="stat-mini-val tabular-nums">{stats.memoCount}</span>
          </div>
          <div className="stat-mini-box">
            <span className="stat-mini-label">質問の回答</span>
            <span className="stat-mini-val tabular-nums">{stats.answeredCount}</span>
          </div>
          <div className="stat-mini-box">
            <span className="stat-mini-label">独自質問</span>
            <span className="stat-mini-val tabular-nums">{stats.customQuestionCount}</span>
          </div>
          <div className="stat-mini-box">
            <span className="stat-mini-label">面談評価</span>
            <span className="stat-mini-val tabular-nums">{stats.ratedCount}</span>
          </div>
        </div>
      </section>

      {/* Backup & Restore (Additional Recommended Feature) */}
      <section className="section-card" aria-labelledby="backup-restore-heading">
        <div className="section-card-head">
          <h2 id="backup-restore-heading" className="section-card-title">
            <Download size={16} />
            バックアップと復元（JSONファイル）
          </h2>
          <span className="feature-tag">追加機能</span>
        </div>

        <p className="detail-prose-muted">
          ブラウザーのキャッシュ削除や端末変更による記録消失を防ぐため、イベント前後や1日の終わりにJSONファイルとして保存しておくことをおすすめします。PCとスマートフォン間のデータ移行にも使えます。
        </p>

        <div className="backup-actions-row">
          <button
            id="export-backup-btn"
            type="button"
            className="action-btn is-primary"
            onClick={handleExportBackup}
          >
            <Download size={16} />
            バックアップを保存（JSON）
          </button>

          <button
            id="import-backup-trigger"
            type="button"
            className="action-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} />
            バックアップから復元
          </button>

          <input
            ref={fileInputRef}
            id="import-backup-input"
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="sr-only"
          />
        </div>

        {pendingImport && (
          <div className="import-preview-card" role="region" aria-label="復元内容の確認">
            <strong style={{ fontSize: 14, color: 'var(--brand-700)' }}>
              復元するバックアップ内容の確認
            </strong>
            <p className="section-card-sub" style={{ color: 'var(--ink-secondary)' }}>
              {pendingImport.exportedAt
                ? `書き出し日時: ${new Date(pendingImport.exportedAt).toLocaleString('ja-JP')}`
                : '書き出し日時: 不明'}
            </p>
            <div className="interest-breakdown tabular-nums" style={{ color: 'var(--ink-primary)' }}>
              <span>お気に入り: {pendingImport.stats.favoriteCount}件</span>
              <span>訪問済み: {pendingImport.stats.visitedCount}件</span>
              <span>メモ企業: {pendingImport.stats.memoCount}社</span>
              <span>回答: {pendingImport.stats.answeredCount}件</span>
              <span>独自質問: {pendingImport.stats.customQuestionCount}件</span>
              <span>評価: {pendingImport.stats.ratedCount}件</span>
            </div>
            <p className="section-card-sub" style={{ color: 'var(--danger-600)' }}>
              ※ 復元を実行すると、現在のブラウザー内データはこのファイルの内容で上書きされます。
            </p>
            <div className="backup-actions-row">
              <button
                id="confirm-import-btn"
                type="button"
                className="action-btn is-primary"
                onClick={handleApplyImport}
              >
                この内容で復元する
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={() => setPendingImport(null)}
              >
                キャンセル
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Safe Reset Section */}
      <section className="section-card" aria-labelledby="reset-data-heading">
        <div className="section-card-head">
          <h2 id="reset-data-heading" className="section-card-title">
            <Trash2 size={16} />
            記録データの初期化
          </h2>
        </div>

        <p className="detail-prose-muted">
          ブラウザーに保存された個人の記録（お気に入り・訪問・メモ・質問回答・評価）をすべて消去します。出展者マスタデータ（exhibitors.json）自体は変更されません。
        </p>

        {!confirmReset ? (
          <div>
            <button
              id="reset-data-trigger"
              type="button"
              className="action-btn is-danger"
              onClick={() => setConfirmReset(true)}
            >
              <Trash2 size={15} />
              すべての記録を初期化
            </button>
          </div>
        ) : (
          <div className="info-box" style={{ borderColor: 'var(--danger-border)', background: 'var(--danger-50)', flexDirection: 'column' }}>
            <strong style={{ color: 'var(--danger-600)' }}>
              本当にすべての記録を削除しますか？（元に戻せません）
            </strong>
            <div className="backup-actions-row">
              <button
                id="confirm-reset-btn"
                type="button"
                className="action-btn is-danger"
                onClick={handleConfirmReset}
              >
                完全に削除する
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={() => setConfirmReset(false)}
              >
                キャンセル
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
