'use client';

import {
  Home, Users, Clock, Star, Trash2, FolderOpen, HardDrive,
  ChevronRight,
} from 'lucide-react';
import { useDriveStore } from '@/store/driveStore';
import { useFolderContents } from '@/hooks/useApi';
import { cn, formatFileSize } from '@/lib/utils';
import type { DriveSection } from '@/types';

const NAV_ITEMS: Array<{ key: DriveSection; label: string; icon: React.ElementType }> = [
  { key: 'drive', label: 'My Drive', icon: Home },
  { key: 'shared', label: 'Shared with me', icon: Users },
  { key: 'recent', label: 'Recent', icon: Clock },
  { key: 'starred', label: 'Starred', icon: Star },
  { key: 'trash', label: 'Trash', icon: Trash2 },
];

const QUOTA_BYTES = 15 * 1024 ** 3; // 15 GB

export function Sidebar() {
  const { section, setSection, currentFolderId, setCurrentFolder } = useDriveStore();
  const { data: rootData } = useFolderContents(null);

  const rootFolders = rootData?.folders ?? [];
  
  const usedBytes = 0; // Will be calculated from API in production

  const usedPct = Math.min(100, Math.round((usedBytes / QUOTA_BYTES) * 100));

  return (
    <aside className="w-56 bg-[#0a0f1a] border-r border-surface-500 flex flex-col py-3 px-2 gap-0.5 overflow-y-auto flex-shrink-0">
      {/* Navigation */}
      <div className="px-3 pb-1 pt-1 text-[10px] font-semibold text-slate-600 uppercase tracking-widest">
        Navigation
      </div>

      {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          className={cn('sidebar-item', section === key && key !== 'drive' && 'active',
            section === 'drive' && key === 'drive' && currentFolderId === null && 'active')}
          onClick={() => { setSection(key); setCurrentFolder(null); }}
        >
          <Icon size={15} />
          <span className="flex-1 text-left">{label}</span>
        </button>
      ))}

      <div className="h-px bg-surface-500 my-2 mx-2" />

      {/* Folders */}
      <div className="px-3 pb-1 text-[10px] font-semibold text-slate-600 uppercase tracking-widest">
        Folders
      </div>

      {rootFolders.length === 0 && (
        <p className="text-xs text-slate-600 px-3 py-1">No folders yet</p>
      )}

      {rootFolders.map((folder: { id: string; name: string }) => (
        <button
          key={folder.id}
          className={cn('sidebar-item', section === 'drive' && currentFolderId === folder.id && 'active')}
          onClick={() => { setSection('drive'); setCurrentFolder(folder.id); }}
        >
          <FolderOpen size={14} className="text-blue-400" />
          <span className="flex-1 text-left truncate text-sm">{folder.name}</span>
          <ChevronRight size={12} className="opacity-40" />
        </button>
      ))}

      {/* Storage usage */}
      <div className="mt-auto px-3 pb-2 pt-4">
        <div className="flex items-center gap-1.5 mb-2">
          <HardDrive size={13} className="text-slate-500" />
          <span className="text-xs text-slate-500">Storage</span>
          <span className="text-xs text-slate-500 ml-auto">{formatFileSize(usedBytes)} / 15 GB</span>
        </div>
        <div className="h-1 bg-surface-500 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full transition-all duration-300"
            style={{ width: `${usedPct}%` }}
          />
        </div>
        <p className="text-[10px] text-slate-600 mt-1">{usedPct}% used</p>
      </div>
    </aside>
  );
}
