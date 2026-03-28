import { useState, useEffect, useCallback } from 'react';
import styles from './EventModal.module.css';
import { FamilyEvent, FamilyMember, EventCategory, CATEGORY_LABELS, CATEGORY_ICONS } from '../../types';

interface EventModalProps {
  initialDate: string;
  event: FamilyEvent | null;
  members: FamilyMember[];
  onSave: (event: FamilyEvent) => void;
  onDelete: (eventId: string) => void;
  onClose: () => void;
}

const generateId = () => `event-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const CATEGORIES: EventCategory[] = ['school', 'work', 'medical', 'hobby', 'other'];

const EventModal = ({
  initialDate,
  event,
  members,
  onSave,
  onDelete,
  onClose,
}: EventModalProps) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState('');
  const [memberId, setMemberId] = useState(members[0]?.id || '');
  const [category, setCategory] = useState<EventCategory>('other');
  const [description, setDescription] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; date?: string; member?: string }>({});

  useEffect(() => {
    if (event) {
      setTitle(event.title);
      setDate(event.date);
      setTime(event.time || '');
      setMemberId(event.memberId);
      setCategory(event.category);
      setDescription(event.description || '');
    } else {
      setTitle('');
      setDate(initialDate);
      setTime('');
      setMemberId(members[0]?.id || '');
      setCategory('other');
      setDescription('');
    }
    setErrors({});
    setShowDeleteConfirm(false);
  }, [event, initialDate, members]);

  const validate = () => {
    const newErrors: { title?: string; date?: string; member?: string } = {};
    if (!title.trim()) newErrors.title = 'タイトルを入力してください';
    if (!date) newErrors.date = '日付を選択してください';
    if (!memberId) newErrors.member = 'メンバーを選択してください';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = useCallback(() => {
    if (!validate()) return;
    const newEvent: FamilyEvent = {
      id: event?.id || generateId(),
      title: title.trim(),
      date,
      time: time || undefined,
      memberId,
      category,
      description: description.trim() || undefined,
    };
    onSave(newEvent);
  }, [title, date, time, memberId, category, description, event, onSave]);

  const handleDelete = useCallback(() => {
    if (event) {
      onDelete(event.id);
    }
  }, [event, onDelete]);

  const handleBackdropClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  const selectedMember = members.find((m) => m.id === memberId);

  return (
    <div
      className={styles.backdrop}
      onClick={handleBackdropClick}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-label={event ? '予定を編集' : '予定を追加'}
    >
      <div className={styles.modal}>
        {/* Header */}
        <div
          className={styles.header}
          style={{ borderTopColor: selectedMember?.color || 'var(--accent)' }}
        >
          <h2 className={styles.headerTitle}>
            {event ? '✏️ 予定を編集' : '➕ 予定を追加'}
          </h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="閉じる">
            ✕
          </button>
        </div>

        {/* Body */}
        <div className={styles.body}>
          {/* Title */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="event-title">
              タイトル <span className={styles.required}>*</span>
            </label>
            <input
              id="event-title"
              type="text"
              className={`${styles.input} ${errors.title ? styles.inputError : ''}`}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="予定のタイトルを入力"
              autoFocus
              maxLength={100}
            />
            {errors.title && <span className={styles.errorMsg}>{errors.title}</span>}
          </div>

          {/* Date and Time row */}
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="event-date">
                日付 <span className={styles.required}>*</span>
              </label>
              <input
                id="event-date"
                type="date"
                className={`${styles.input} ${errors.date ? styles.inputError : ''}`}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                }}
              />
              {errors.date && <span className={styles.errorMsg}>{errors.date}</span>}
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="event-time">
                時間 <span className={styles.optional}>（任意）</span>
              </label>
              <input
                id="event-time"
                type="time"
                className={styles.input}
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>

          {/* Member */}
          <div className={styles.field}>
            <label className={styles.label}>
              メンバー <span className={styles.required}>*</span>
            </label>
            <div className={styles.memberGrid}>
              {members.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  className={`${styles.memberChip} ${memberId === member.id ? styles.memberChipActive : ''}`}
                  style={
                    memberId === member.id
                      ? { backgroundColor: member.color, borderColor: member.color, color: '#fff' }
                      : { borderColor: member.color, color: member.color }
                  }
                  onClick={() => {
                    setMemberId(member.id);
                    if (errors.member) setErrors((prev) => ({ ...prev, member: undefined }));
                  }}
                >
                  {member.name}
                </button>
              ))}
            </div>
            {errors.member && <span className={styles.errorMsg}>{errors.member}</span>}
          </div>

          {/* Category */}
          <div className={styles.field}>
            <label className={styles.label}>カテゴリ</label>
            <div className={styles.categoryGrid}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`${styles.categoryChip} ${category === cat ? styles.categoryChipActive : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  <span>{CATEGORY_ICONS[cat]}</span>
                  <span>{CATEGORY_LABELS[cat]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="event-desc">
              メモ <span className={styles.optional}>（任意）</span>
            </label>
            <textarea
              id="event-desc"
              className={styles.textarea}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="メモを入力..."
              rows={3}
              maxLength={500}
            />
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          {event && !showDeleteConfirm && (
            <button
              type="button"
              className={styles.deleteBtn}
              onClick={() => setShowDeleteConfirm(true)}
            >
              🗑 削除
            </button>
          )}
          {event && showDeleteConfirm && (
            <div className={styles.deleteConfirm}>
              <span className={styles.deleteConfirmText}>本当に削除しますか？</span>
              <button
                type="button"
                className={styles.deleteConfirmYes}
                onClick={handleDelete}
              >
                削除する
              </button>
              <button
                type="button"
                className={styles.deleteConfirmNo}
                onClick={() => setShowDeleteConfirm(false)}
              >
                キャンセル
              </button>
            </div>
          )}
          <div className={styles.footerRight}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              キャンセル
            </button>
            <button
              type="button"
              className={styles.saveBtn}
              style={{
                backgroundColor: selectedMember?.color || 'var(--accent)',
                borderColor: selectedMember?.color || 'var(--accent)',
              }}
              onClick={handleSave}
            >
              {event ? '更新する' : '追加する'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventModal;
