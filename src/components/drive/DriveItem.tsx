'use client';

import {
  Folder, Star, MoreHorizontal, RotateCcw, X,
} from 'lucide-react';
import { useDriveStore } from '@/store/driveStore';
import { cn, formatFileSize, formatRelativeDate, getFileColor, getFileEmoji } from '@/lib/utils';
import type { DriveFile, Folder as FolderType } from '@/types';

// ── File Icon ─────────────────────────────────────────────────────────────────
export function FileIcon({ mimeType, size = 36 }: { mimeType: string; size?: number }) {
  const color = getFileColor(mimeType);
  const emoji = getFileEmoji(mimeType);
  return (
    <div
      className="rounded-xl flex items-center justify-center flex-shrink-0"
      style={{
        width: size,
        height: size,
        background: `${color}22`,
        border: `1.5px solid ${color}44`,
      }}
    >
      <span style={{ fontSize: size * 0.45 }}>{emoji}</span>
    </div>
  );
}

// ── Folder Card ───────────────────────────────────────────────────────────────
interface FolderCardProps {
  folder: FolderType;
  isSelected: boolean;
  isTrash?: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onAction: (action: string) => void;
}

export function FolderCard({
  folder, isSelected, isTrash, onSelect, onOpen, onAction,
}: FolderCardProps) {
  const openContextMenu = useDriveStore((s) => s.openContextMenu);

  const handleMenu = (e: React.MouseEvent) => {
  e.preventDefault();
  e.stopPropagation();
  e.nativeEvent.stopImmediatePropagation();
  openContextMenu({
      x: e.clientX,
      y: e.clientY,
      id: folder.id,
      type: 'folder',
      name: folder.name,
      isTrash: isTrash ?? false,
      isFile: false,
    });
  };

  return (
    <div
      className={cn('item-card group relative select-none', isSelected && 'selected')}
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      onDoubleClick={(e) => { e.stopPropagation(); onOpen(); }}
      onContextMenu={handleMenu}
    >
      <div className="flex items-start gap-3 mb-2">
        <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center flex-shrink-0">
          <Folder size={17} className="text-blue-400" />
        </div>
        <div className="flex-1 min-w-0 pt-0.5">
          <p className="text-sm font-medium text-slate-200 truncate">{folder.name}</p>
          <p className="text-xs text-slate-500 mt-0.5">{formatRelativeDate(folder.updatedAt)}</p>
        </div>
      </div>

      <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity flex gap-0.5">
        {!isTrash && (
          <button
  className="p-1 rounded-md hover:bg-surface-500 transition-colors"
  style={{ color: '#f59e0b' }}
  onClick={(e) => { e.stopPropagation(); onAction('star'); }}
  title="Star / Unstar"
>
  <Star size={12} />
</button>
        )}
        <button
          className="p-1 rounded-md hover:bg-surface-500 text-slate-500 hover:text-slate-200 transition-colors"
          onClick={handleMenu}
        >
          <MoreHorizontal size={13} />
        </button>
      </div>
    </div>
  );
}

// ── File Card ─────────────────────────────────────────────────────────────────
interface FileCardProps {
  file: DriveFile;
  isSelected: boolean;
  isTrash?: boolean;
  onSelect: () => void;
  onAction: (action: string) => void;
}

export function FileCard({
  file, isSelected, isTrash, onSelect, onAction,
}: FileCardProps) {
  const openContextMenu = useDriveStore((s) => s.openContextMenu);

  const handleMenu = (e: React.MouseEvent) => {
  e.preventDefault();
  e.stopPropagation();
  e.nativeEvent.stopImmediatePropagation();
  openContextMenu({
      x: e.clientX,
      y: e.clientY,
      id: file.id,
      type: 'file',
      name: file.name,
      isTrash: isTrash ?? false,
      isFile: true,
    });
  };

  return (
    <div
      className={cn('item-card group relative select-none', isSelected && 'selected')}
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      onDoubleClick={(e) => { e.stopPropagation(); onAction('open'); }}
      onContextMenu={handleMenu}
    >
      <div className="flex items-start gap-3 mb-2">
        <FileIcon mimeType={file.mimeType} size={36} />
        <div className="flex-1 min-w-0 pt-0.5">
          <p className="text-sm font-medium text-slate-200 truncate">{file.name}</p>
          <p className="text-xs text-slate-500 mt-0.5">{formatFileSize(file.sizeBytes)}</p>
        </div>
      </div>
      <p className="text-xs text-slate-600">{formatRelativeDate(file.updatedAt)}</p>

      <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity flex gap-0.5">
        {!isTrash && (
         <button
  className="p-1 rounded-md hover:bg-surface-500 transition-colors"
  style={{ color: '#f59e0b' }}
  onClick={(e) => { e.stopPropagation(); onAction('star'); }}
  title="Star / Unstar"
>
  <Star size={12} />
</button>
        )}
        <button
          className="p-1 rounded-md hover:bg-surface-500 text-slate-500 hover:text-slate-200 transition-colors"
          onClick={handleMenu}
        >
          <MoreHorizontal size={13} />
        </button>
      </div>
    </div>
  );
}

// ── List Row ──────────────────────────────────────────────────────────────────
interface ListRowProps {
  item: (DriveFile | FolderType) & { _type: 'file' | 'folder' };
  isSelected: boolean;
  isTrash?: boolean;
  onSelect: () => void;
  onOpen?: () => void;
  onAction: (action: string) => void;
}

export function ListRow({
  item, isSelected, isTrash, onSelect, onOpen, onAction,
}: ListRowProps) {
  const isFolder = item._type === 'folder';
  const openContextMenu = useDriveStore((s) => s.openContextMenu);

 const handleMenu = (e: React.MouseEvent) => {
  e.preventDefault();
  e.stopPropagation();
  e.nativeEvent.stopImmediatePropagation();
  openContextMenu({
      x: e.clientX,
      y: e.clientY,
      id: item.id,
      type: item._type,
      name: item.name,
      isTrash: isTrash ?? false,
      isFile: !isFolder,
    });
  };

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-2.5 rounded-lg cursor-pointer group transition-colors',
        isSelected ? 'bg-blue-950/40' : 'hover:bg-surface-700'
      )}
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (isFolder && onOpen) onOpen();
        else if (!isFolder) onAction('open');
      }}
      onContextMenu={handleMenu}
    >
      {isFolder ? (
        <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/25 flex items-center justify-center flex-shrink-0">
          <Folder size={14} className="text-blue-400" />
        </div>
      ) : (
        <FileIcon mimeType={(item as DriveFile).mimeType} size={28} />
      )}

      <span className="flex-1 text-sm text-slate-200 truncate">{item.name}</span>

      {!isFolder && (
        <span className="text-xs text-slate-500 w-20 text-right">
          {formatFileSize((item as DriveFile).sizeBytes)}
        </span>
      )}

      <span className="text-xs text-slate-500 w-28 text-right">
        {formatRelativeDate(item.updatedAt)}
      </span>

      <div className="opacity-0 group-hover:opacity-100 flex gap-0.5 transition-opacity w-16 justify-end">
        {isTrash ? (
          <>
            <button
              className="p-1.5 rounded-md hover:bg-surface-500 text-slate-500 hover:text-green-400 transition-colors"
              onClick={(e) => { e.stopPropagation(); onAction('restore'); }}
            >
              <RotateCcw size={13} />
            </button>
            <button
              className="p-1.5 rounded-md hover:bg-surface-500 text-slate-500 hover:text-red-400 transition-colors"
              onClick={(e) => { e.stopPropagation(); onAction('purge'); }}
            >
              <X size={13} />
            </button>
          </>
        ) : (
          <button
            className="p-1.5 rounded-md hover:bg-surface-500 text-slate-500 hover:text-slate-200 transition-colors"
            onClick={handleMenu}
          >
            <MoreHorizontal size={13} />
          </button>
        )}
      </div>
    </div>
  );
}