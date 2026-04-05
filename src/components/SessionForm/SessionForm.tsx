import { useState } from 'react';
import { Session, Participant, SAMPLE_THEMES, PRESET_COLORS } from '../../types';
import { generateId } from '../../utils/dateUtils';
import styles from './SessionForm.module.css';

interface Props {
  onSave: (session: Session) => void;
  onCancel: () => void;
}

function SessionForm({ onSave, onCancel }: Props) {
  const [theme, setTheme] = useState('');
  const [description, setDescription] = useState('');
  const [timerMinutes, setTimerMinutes] = useState(30);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [newName, setNewName] = useState('');

  const addParticipant = () => {
    if (!newName.trim()) return;
    const color = PRESET_COLORS[participants.length % PRESET_COLORS.length];
    setParticipants([...participants, { id: generateId(), name: newName.trim(), color }]);
    setNewName('');
  };

  const removeParticipant = (id: string) => {
    setParticipants(participants.filter((p) => p.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!theme.trim()) return;

    const session: Session = {
      id: generateId(),
      theme: theme.trim(),
      description: description.trim(),
      participants,
      entries: [],
      status: 'preparing',
      createdAt: new Date().toISOString(),
      timerMinutes,
    };
    onSave(session);
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>新しい対話セッション</h2>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label}>テーマ（問い）</label>
          <input
            type="text"
            className={styles.input}
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            placeholder="哲学的な問いを入力..."
            required
          />
          <div className={styles.suggestions}>
            <span className={styles.sugLabel}>テーマ例：</span>
            <div className={styles.sugList}>
              {SAMPLE_THEMES.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={styles.sugBtn}
                  onClick={() => setTheme(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>説明（任意）</label>
          <textarea
            className={styles.textarea}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="このテーマを選んだ理由や背景..."
            rows={3}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>対話時間（分）</label>
          <div className={styles.timerRow}>
            {[15, 20, 30, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                className={`${styles.timerBtn} ${timerMinutes === m ? styles.timerBtnActive : ''}`}
                onClick={() => setTimerMinutes(m)}
              >
                {m}分
              </button>
            ))}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>参加者</label>
          <div className={styles.addRow}>
            <input
              type="text"
              className={styles.input}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="参加者の名前"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addParticipant();
                }
              }}
            />
            <button type="button" className={styles.addBtn} onClick={addParticipant}>
              追加
            </button>
          </div>
          {participants.length > 0 && (
            <div className={styles.participantList}>
              {participants.map((p) => (
                <div key={p.id} className={styles.participant}>
                  <span
                    className={styles.participantDot}
                    style={{ background: p.color }}
                  />
                  <span className={styles.participantName}>{p.name}</span>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => removeParticipant(p.id)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.cancelBtn} onClick={onCancel}>
            キャンセル
          </button>
          <button type="submit" className={styles.submitBtn} disabled={!theme.trim()}>
            セッションを作成
          </button>
        </div>
      </form>
    </div>
  );
}

export default SessionForm;
