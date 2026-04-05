import { Session } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import styles from './SessionList.module.css';

interface Props {
  sessions: Session[];
  onSelect: (session: Session) => void;
  onCreate: () => void;
}

function SessionList({ sessions, onSelect, onCreate }: Props) {
  const activeSessions = sessions.filter((s) => s.status !== 'completed');
  const completedSessions = sessions.filter((s) => s.status === 'completed');

  const statusLabel = (status: Session['status']) => {
    switch (status) {
      case 'preparing': return '準備中';
      case 'active': return '対話中';
      case 'reflecting': return '振り返り中';
      case 'completed': return '完了';
    }
  };

  const statusClass = (status: Session['status']) => {
    switch (status) {
      case 'preparing': return styles.statusPreparing;
      case 'active': return styles.statusActive;
      case 'reflecting': return styles.statusReflecting;
      case 'completed': return styles.statusCompleted;
    }
  };

  const renderCard = (session: Session) => (
    <button
      key={session.id}
      className={styles.card}
      onClick={() => onSelect(session)}
    >
      <div className={styles.cardHeader}>
        <span className={`${styles.status} ${statusClass(session.status)}`}>
          {statusLabel(session.status)}
        </span>
        <span className={styles.date}>{formatDate(session.createdAt)}</span>
      </div>
      <h3 className={styles.theme}>{session.theme}</h3>
      {session.description && (
        <p className={styles.description}>{session.description}</p>
      )}
      <div className={styles.cardFooter}>
        <span className={styles.meta}>
          {session.participants.length}人の参加者
        </span>
        <span className={styles.meta}>
          {session.entries.length}件の記録
        </span>
        <span className={styles.meta}>
          {session.timerMinutes}分
        </span>
      </div>
    </button>
  );

  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h2 className={styles.heroTitle}>哲学対話ファシリテーション</h2>
        <p className={styles.heroSub}>
          問いを立て、対話を深め、共に考える場をつくりましょう
        </p>
        <button className={styles.createBtn} onClick={onCreate}>
          新しい対話セッションを作成
        </button>
      </div>

      {activeSessions.length > 0 && (
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>進行中のセッション</h3>
          <div className={styles.grid}>
            {activeSessions.map(renderCard)}
          </div>
        </section>
      )}

      {completedSessions.length > 0 && (
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>過去のセッション</h3>
          <div className={styles.grid}>
            {completedSessions.map(renderCard)}
          </div>
        </section>
      )}

      {sessions.length === 0 && (
        <div className={styles.empty}>
          <p className={styles.emptyIcon}>🤔</p>
          <p className={styles.emptyText}>まだセッションがありません</p>
          <p className={styles.emptyHint}>最初の哲学対話を始めてみましょう</p>
        </div>
      )}
    </div>
  );
}

export default SessionList;
