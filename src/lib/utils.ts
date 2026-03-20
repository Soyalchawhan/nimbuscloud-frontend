import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format } from 'date-fns';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const formatFileSize = (bytes: number): string => {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
};

export const formatDate = (date: string) => {
  if (!date) return '—';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '—';
  return format(d, 'MMM d, yyyy');
};

export const formatRelativeDate = (date: string) => {
  if (!date) return '—';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '—';
  return formatDistanceToNow(d, { addSuffix: true });
};
export const getFileColor = (mimeType: string): string => {
  if (mimeType?.startsWith('image/')) return '#f59e0b';
  if (mimeType?.startsWith('video/')) return '#8b5cf6';
  if (mimeType?.startsWith('audio/')) return '#ec4899';
  if (mimeType?.includes('pdf')) return '#ef4444';
  if (mimeType?.includes('spreadsheet') || mimeType?.includes('excel')) return '#10b981';
  if (mimeType?.includes('presentation')) return '#f97316';
  if (mimeType?.includes('word') || mimeType?.includes('document')) return '#3b82f6';
  if (mimeType?.includes('zip') || mimeType?.includes('tar') || mimeType?.includes('gzip')) return '#6b7280';
  return '#60a5fa';
};

export const getFileEmoji = (mimeType: string): string => {
  if (mimeType?.startsWith('image/')) return '🖼️';
  if (mimeType?.startsWith('video/')) return '🎬';
  if (mimeType?.startsWith('audio/')) return '🎵';
  if (mimeType?.includes('pdf')) return '📄';
  if (mimeType?.includes('spreadsheet') || mimeType?.includes('excel')) return '📊';
  if (mimeType?.includes('presentation')) return '📽️';
  if (mimeType?.includes('word') || mimeType?.includes('document')) return '📝';
  if (mimeType?.includes('zip') || mimeType?.includes('tar')) return '📦';
  if (mimeType?.includes('json') || mimeType?.includes('javascript')) return '⚙️';
  return '📁';
};

export const sanitizeFileName = (name: string): string =>
  name.replace(/[<>:"/\\|?*\x00-\x1F]/g, '_').trim();
