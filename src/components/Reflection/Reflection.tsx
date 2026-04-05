import { useState } from 'react';
import { Session, SessionReflection, ENTRY_TYPE_LABELS, ENTRY_TYPE_ICONS } from '../../types';
import { formatDateTime } from '../../utils/dateUtils';
import styles from './Reflection.module.css';

interface Props {
  session: Session;
  onUpdate: (session: Session) => void;
  onBack: () => void;
}

function Reflection({ session, onUpdate, onBack }: Props) {
  const [summary, setSummary] = useState(session.reflection?.summary || '');
  const [newInsight, setNewInsight] = useState('');
  const [keyInsights, setKeyInsights] = useState<string[]>(
    session.reflection?.keyInsights || []
  );
  const [feedback, setFeedback] = useState<Record<string, string>>(
    () => {
      const map: Record<string, string> = {};
      session.reflection?.participantFeedback.forEach((f) => {
        map[f.participantId] = f.comment;
      });
      return map;
    }
  );

  const addInsight = () => {
    if (!newInsight.trim()) return;
    setKeyInsights([...keyInsights, newInsight.trim()]);
    setNewInsight('');
  };

  const removeInsight = (index: number) => {
    setKeyInsights(keyInsights.filter((_, i) => i !== index));
  };

  const saveReflection = () => {
    const reflection: SessionReflection = {
      summary: summary.trim(),
      keyInsights,
      participantFeedback: Object.entries(feedback)
        .filter(([, comment]) => comment.trim())
        .map(([participantId, comment]) => ({ participantId, comment: comment.trim() })),
    };
    onUpdate({
      ...session,
      reflection,
      status: 'completed',
    });
  };

  const saveAsDraft = () => {
    const reflection: SessionReflection = {
      summary: summary.trim(),
      keyInsights,
      participantFeedback: Object.entries(feedback)
        .filter(([, comment]) => comment.trim())
        .map(([participantId, comment]) => ({ participantId, comment: comment.trim() })),
    };
    onUpdate({ ...session, reflection });
  };

  const getParticipant = (id: string) =>
    session.participants.find((p) => p.id === id);

  const entryStats = () => {
    const stats: Record<string, number> = {};
    session.entries.forEach((e) => {
      stats[e.type] = (stats[e.type] || 0) + 1;
    });
    return stats;
  };

  const participantStats = () => {
    const stats: Record<string, number> = {};
    session.entries.forEach((e) => {
      stats[e.participantId] = (stats[e.participantId] || 0) + 1;
    });
    return stats;
  };

  const stats = entryStats();
  const pStats = participantStats();

  return (
    <div className={styles.container}>
      <button className={styles.backBtn} onClick={onBack}>
        ← 一覧に戻る
      </button>

      <div className={styles.header}>
        <h2 className={styles.theme}>{session.theme}</h2>
        {session.startedAt && (
          <p className={styles.dateInfo}>
            {formatDateTime(session.startedAt)}
            {session.endedAt && ` 〜 ${formatDateTime(session.endedAt)}`}
          </p>
        )}
      </div>

      {/* Statistics */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statValue}>{session.participants.length}</span>
          <span className={styles.statLabel}>参加者</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statValue}>{session.entries.length}</span>
          <span className={styles.statLabel}>発言記録</span>
        </div>
        {Object.entries(stats).map(([type, count]) => (
          <div key={type} className={styles.statCard}>
            <span className={styles.statValue}>
              {ENTRY_TYPE_ICONS[type as keyof typeof ENTRY_TYPE_ICONS]} {count}
            </span>
            <span className={styles.statLabel}>
              {ENTRY_TYPE_LABELS[type as keyof typeof ENTRY_TYPE_LABELS]}
            </span>
          </div>
        ))}
      </div>

      {/* Participant Breakdown */}
      {session.participants.length > 0 && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>参加者別の発言数</h3>
          <div className={styles.barChart}>
            {session.participants.map((p) => {
              const count = pStats[p.id] || 0;
              const max = Math.max(...Object.values(pStats), 1);
              return (
                <div key={p.id} className={styles.barRow}>
                  <span className={styles.barLabel} style={{ color: p.color }}>
                    {p.name}
                  </span>
                  <div className={styles.barTrack}>
                    <div
                      className={styles.barFill}
                      style={{ width: `${(count / max) * 100}%`, background: p.color }}
                    />
                  </div>
                  <span className={styles.barCount}>{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dialogue Log */}
      {session.entries.length > 0 && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>対話の記録</h3>
          <div className={styles.entryList}>
            {session.entries.map((entry) => {
              const participant = getParticipant(entry.participantId);
              return (
                <div key={entry.id} className={styles.entry}>
                  <span className={styles.entryAuthor} style={{ color: participant?.color }}>
                    {participant?.name || '不明'}
                  </span>
                  <span className={styles.entryBadge}>
                    {ENTRY_TYPE_ICONS[entry.type]} {ENTRY_TYPE_LABELS[entry.type]}
                  </span>
                  <p className={styles.entryText}>{entry.content}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Reflection Form */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>振り返り</h3>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>対話の要約</label>
          <textarea
            className={styles.textarea}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="この対話で話し合われたことをまとめてみましょう..."
            rows={4}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>気づき・学び</label>
          <div className={styles.insightAddRow}>
            <input
              type="text"
              className={styles.insightInput}
              value={newInsight}
              onChange={(e) => setNewInsight(e.target.value)}
              placeholder="新しい気づきを追加..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addInsight();
                }
              }}
            />
            <button className={styles.insightAddBtn} onClick={addInsight}>追加</button>
          </div>
          {keyInsights.length > 0 && (
            <ul className={styles.insightList}>
              {keyInsights.map((insight, i) => (
                <li key={i} className={styles.insightItem}>
                  <span>{insight}</span>
                  <button
                    className={styles.insightRemove}
                    onClick={() => removeInsight(i)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {session.participants.length > 0 && (
          <div className={styles.field}>
            <label className={styles.fieldLabel}>参加者のコメント</label>
            <div className={styles.feedbackList}>
              {session.participants.map((p) => (
                <div key={p.id} className={styles.feedbackItem}>
                  <span className={styles.feedbackName} style={{ color: p.color }}>
                    {p.name}
                  </span>
                  <input
                    type="text"
                    className={styles.feedbackInput}
                    value={feedback[p.id] || ''}
                    onChange={(e) =>
                      setFeedback({ ...feedback, [p.id]: e.target.value })
                    }
                    placeholder="感想やコメント..."
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className={styles.actions}>
        <button className={styles.draftBtn} onClick={saveAsDraft}>
          下書き保存
        </button>
        <button className={styles.completeBtn} onClick={saveReflection}>
          振り返りを完了
        </button>
      </div>
    </div>
  );
}

export default Reflection;
