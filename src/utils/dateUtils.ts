import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  parseISO,
  isAfter,
  isBefore,
  addDays,
} from 'date-fns';
import { ja } from 'date-fns/locale';

export const formatDate = (date: Date, fmt: string): string => {
  return format(date, fmt, { locale: ja });
};

export const getCalendarDays = (currentDate: Date): Date[] => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  return eachDayOfInterval({ start: calStart, end: calEnd });
};

export const isSameMonthDate = (date: Date, currentDate: Date): boolean => {
  return isSameMonth(date, currentDate);
};

export const isSameDayDate = (date1: Date, date2: Date): boolean => {
  return isSameDay(date1, date2);
};

export const isTodayDate = (date: Date): boolean => {
  return isToday(date);
};

export const navigateMonth = (date: Date, direction: 'prev' | 'next'): Date => {
  return direction === 'next' ? addMonths(date, 1) : subMonths(date, 1);
};

export const parseDate = (dateStr: string): Date => {
  return parseISO(dateStr);
};

export const formatEventDate = (dateStr: string): string => {
  const date = parseISO(dateStr);
  return format(date, 'M月d日(E)', { locale: ja });
};

export const formatMonthYear = (date: Date): string => {
  return format(date, 'yyyy年M月', { locale: ja });
};

export const getUpcomingEvents = (
  events: { date: string; [key: string]: unknown }[],
  days: number = 30
): { date: string; [key: string]: unknown }[] => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const futureDate = addDays(today, days);

  return events
    .filter((event) => {
      const eventDate = parseISO(event.date);
      return (
        (isAfter(eventDate, today) || isSameDay(eventDate, today)) &&
        isBefore(eventDate, futureDate)
      );
    })
    .sort((a, b) => {
      const dateA = parseISO(a.date);
      const dateB = parseISO(b.date);
      if (dateA < dateB) return -1;
      if (dateA > dateB) return 1;
      // Sort by time if dates are equal
      const timeA = (a.time as string) || '00:00';
      const timeB = (b.time as string) || '00:00';
      return timeA.localeCompare(timeB);
    });
};

export const getWeekDayNames = (): string[] => {
  return ['日', '月', '火', '水', '木', '金', '土'];
};

export const toDateString = (date: Date): string => {
  return format(date, 'yyyy-MM-dd');
};
