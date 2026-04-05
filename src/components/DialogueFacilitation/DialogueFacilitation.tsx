import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Session,
  DialogueEntry,
  Participant,
  DIALOGUE_RULES,
  ENTRY_TYPE_LABELS,
  ENTRY_TYPE_ICONS,
  PRESET_COLORS,
} from '../../types';
import { generateId, formatTime } from '../../utils/dateUtils';
import ParticipantManager from '../ParticipantManager/ParticipantManager';
import styles from './DialogueFacilitation.module.css';

interface Props {
  session: Session;
  onUpdate: (session: Session) => void;
  onFinish: () => void;
  onBack: () => void;
}

function DialogueFacilitation({ session, onUpdate, onFinish, onBack }: Props) {
  const [timerSeconds, setTimerSeconds] = useState(() => {
    if (session.status === 'active' && session.startedAt) {
      const elapsed = Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000);
      return Math.max(0, session.timerMinutes * 60 - elapsed);
    }
    return session.timerMinutes * 60;
  });
  const [isRunning, setIsRunning] = useState(session.status === 'active');
  const [showRules, setShowRules] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [entryContent, setEntryContent] = useState('');
  const [entryType, setEntryType] = useState<DialogueEntry['type']>('opinion');
  const [selectedParticipant, setSelectedParticipant] = useState<string>(
    session.participants[0]?.id || ''
  );
  const logRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isRunning && timerSeconds > 0) {
      timerRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, timerSeconds]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [session.entries.length]);

  const startDialogue = useCallback(() => {
    setIsRunning(true);
    onUpdate({
      ...session,
      status: 'active',
      startedAt: new Date().toISOString(),
    });
  }, [session, onUpdate]);

  const pauseDialogue = () => setIsRunning(false);
  const resumeDialogue = () => setIsRunning(true);

  const addEntry = () => {
    if (!entryContent.trim() || !selectedParticipant) return;
    const entry: DialogueEntry = {
      id: generateId(),
      participantId: selectedParticipant,
      content: entryContent.trim(),
      timestamp: Date.now(),
      type: entryType,
    };
    onUpdate({
      ...session,
      entries: [...session.entries, entry],
    });
    setEntryContent('');
  };

  const deleteEntry = (entryId: string) => {
    onUpdate({
      ...session,
      entries: session.entries.filter((e) => e.id !== entryId),
    });
  };

  const handleFinish = () => {
    setIsRunning(false);
    onUpdate({
      ...session,
      status: 'reflecting',
      endedAt: new Date().toISOString(),
    });
    onFinish();
  };

  const handleUpdateParticipants = (participants: Participant[]) => {
    onUpdate({ ...session, participants });
    if (participants.length > 0 && !participants.find((p) => p.id === selectedParticipant)) {
      setSelectedParticipant(participants[0].id);
    }
  };

  const addQuickParticipant = () => {
    const name = prompt('参加者の名前を入力してください');
    if (!name?.trim()) return;
    const color = PRESET_COLORS[session.participants.length % PRESET_COLORS.length];
    const newP: Participant = { id: generateId(), name: name.trim(), color };
    onUpdate({ ...session, participants: [...session.participants, newP] });
  };

  const getParticipant = (id: string) =>
    session.participants.find((p) => p.id === id);

  const timerProgress = timerSeconds / (session.timerMinutes * 60);
  const isLowTime = timerSeconds > 0 && timerSeconds <= 60;

  return (
    <div className={styles.container}>
      {/* Top Bar */}
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={onBack}>
          ← 一覧に戻る
        </button>
        <div className={styles.topActions}>
          <button className={styles.actionBtn} onClick={() => setShowRules(true)}>
            対話のルール
          </button>
          <button className={styles.actionBtn} onClick={() => setShowParticipants(true)}>
            参加者管理
          </button>
          {session.status === 'active' && (
            <button className={styles.finishBtn} onClick={handleFinish}>
              対話を終了
            </button>
          )}
        </div>
      </div>

      {/* Theme */}
      <div className={styles.themeArea}>
        <h2 className={styles.theme}>{session.theme}</h2>
        {session.description && (
          <p className={styles.themeDesc}>{session.description}</p>
        )}
      </div>

      {/* Timer */}
      <div className={styles.timerArea}>
        <div className={styles.timerBar}>
          <div
            className={`${styles.timerFill} ${isLowTime ? styles.timerLow : ''}`}
            style={{ width: `${timerProgress * 100}%` }}
          />
        </div>
        <div className={styles.timerRow}>
          <span className={`${styles.timerDisplay} ${isLowTime ? styles.timerDisplayLow : ''}`}>
            {formatTime(timerSeconds)}
          </span>
          <div className={styles.timerControls}>
            {session.status === 'preparing' && (
              <button className={styles.startBtn} onClick={startDialogue}>
                対話を開始する
              </button>
            )}
            {session.status === 'active' && isRunning && (
              <button className={styles.pauseBtn} onClick={pauseDialogue}>
                一時停止
              </button>
            )}
            {session.status === 'active' && !isRunning && (
              <button className={styles.resumeBtn} onClick={resumeDialogue}>
                再開
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Participants */}
      <div className={styles.participantsRow}>
        {session.participants.map((p) => (
          <button
            key={p.id}
            className={`${styles.participantChip} ${
              selectedParticipant === p.id ? styles.participantChipActive : ''
            }`}
            style={
              selectedParticipant === p.id
                ? { background: p.color, borderColor: p.color, color: '#fff' }
                : { borderColor: p.color, color: p.color }
            }
            onClick={() => setSelectedParticipant(p.id)}
          >
            {p.name}
          </button>
        ))}
        <button className={styles.addParticipantBtn} onClick={addQuickParticipant}>
          + 追加
        </button>
      </div>

      {/* Main Area: Log + Input */}
      <div className={styles.mainArea}>
        {/* Dialogue Log */}
        <div className={styles.log} ref={logRef}>
          {session.entries.length === 0 && (
            <div className={styles.logEmpty}>
              <p>まだ記録がありません</p>
              <p className={styles.logEmptyHint}>
                {session.status === 'preparing'
                  ? '「対話を開始する」ボタンを押して始めましょう'
                  : '下の入力欄から対話の内容を記録しましょう'}
              </p>
            </div>
          )}
          {session.entries.map((entry) => {
            const participant = getParticipant(entry.participantId);
            return (
              <div key={entry.id} className={styles.entry}>
                <div className={styles.entryHeader}>
                  <span
                    className={styles.entryAuthor}
                    style={{ color: participant?.color }}
                  >
                    {participant?.name || '不明'}
                  </span>
                  <span className={styles.entryType}>
                    {ENTRY_TYPE_ICONS[entry.type]} {ENTRY_TYPE_LABELS[entry.type]}
                  </span>
                  <button
                    className={styles.entryDelete}
                    onClick={() => deleteEntry(entry.id)}
                    title="削除"
                  >
                    ×
                  </button>
                </div>
                <p className={styles.entryContent}>{entry.content}</p>
              </div>
            );
          })}
        </div>

        {/* Input Area */}
        {(session.status === 'active' || session.status === 'preparing') && (
          <div className={styles.inputArea}>
            <div className={styles.typeRow}>
              {(Object.keys(ENTRY_TYPE_LABELS) as DialogueEntry['type'][]).map((type) => (
                <button
                  key={type}
                  className={`${styles.typeBtn} ${entryType === type ? styles.typeBtnActive : ''}`}
                  onClick={() => setEntryType(type)}
                >
                  {ENTRY_TYPE_ICONS[type]} {ENTRY_TYPE_LABELS[type]}
                </button>
              ))}
            </div>
            <div className={styles.inputRow}>
              <textarea
                className={styles.entryInput}
                value={entryContent}
                onChange={(e) => setEntryContent(e.target.value)}
                placeholder="発言や気づきを記録..."
                rows={2}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    addEntry();
                  }
                }}
              />
              <button
                className={styles.sendBtn}
                onClick={addEntry}
                disabled={!entryContent.trim() || !selectedParticipant}
              >
                記録
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Rules Modal */}
      {showRules && (
        <div className={styles.overlay} onClick={() => setShowRules(false)}>
          <div className={styles.rulesModal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.rulesTitle}>対話のルール</h3>
            <ul className={styles.rulesList}>
              {DIALOGUE_RULES.map((rule, i) => (
                <li key={i} className={styles.ruleItem}>
                  <span className={styles.ruleNum}>{i + 1}</span>
                  {rule}
                </li>
              ))}
            </ul>
            <button className={styles.closeBtn} onClick={() => setShowRules(false)}>
              閉じる
            </button>
          </div>
        </div>
      )}

      {/* Participant Manager Modal */}
      {showParticipants && (
        <ParticipantManager
          participants={session.participants}
          onUpdate={handleUpdateParticipants}
          onClose={() => setShowParticipants(false)}
        />
      )}
    </div>
  );
}

export default DialogueFacilitation;
