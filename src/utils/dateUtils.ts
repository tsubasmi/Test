import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function formatDateTime(isoString: string): string {
  return format(new Date(isoString), 'yyyy年M月d日 HH:mm', { locale: ja });
}

export function formatDate(isoString: string): string {
  return format(new Date(isoString), 'yyyy年M月d日', { locale: ja });
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}
