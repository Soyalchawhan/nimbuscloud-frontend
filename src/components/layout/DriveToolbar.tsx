'use client';

import { useState } from 'react';
import { Plus, Upload, Grid3X3, List, SortAsc, ChevronRight, FolderPlus } from 'lucide-react';
import { useDriveStore } from '@/store/driveStore';
import { useFolderContents, useCreateFolder } from '@/hooks/useApi';
import { useUpload } from '@/hooks/useUpload';
import { useDropzone } from 'react-dropzone';
import { cn } from '@/lib/utils';
import type { SortBy } from '@/types';

const SORT_OPTIONS: Array<{ key: SortBy; label: string }> = [
  { key: 'name', label: 'Name' },
  { key: 'date', label: 'Date modified' },
  { key: 'size', label: 'Size' },
];

export function DriveToolbar() {
  const { currentFolderId, viewMode, sortBy, section, setViewMode, setSortBy, setCurrentFolder } = useDriveStore();
  const { data } = useFolderContents(currentFolderId);
  const createFolder = useCreateFolder();
  const { uploadFiles } = useUpload();

  const [showNewMenu, setShowNewMenu] = useState(false);
  const [showSort, setShowSort] = useState(false);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const { getInputProps, open } = useDropzone({
    noClick: true,
    noKeyboard: true,
    onDrop: (files) => {
      uploadFiles(files);
      setShowNewMenu(false);
    },
  });

  const breadcrumb = data?.path ?? [];
  const isDrive = section === 'drive';

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    await createFolder.mutateAsync({
      name: newFolderName.trim(),
      parentId: currentFolderId,
    });
    setNewFolderName('');
    setCreatingFolder(false);
    setShowNewMenu(false);
  };

  const sectionLabel =
    section === 'drive' ? 'My Drive' :
    section === 'shared' ? 'Shared with me' :
    section === 'starred' ? 'Starred' :
    section === 'recent' ? 'Recent' : 'Trash';

  return (
    <div className="flex items-center gap-2 px-5 py-3 border-b border-surface-500 bg-surface-900 flex-shrink-0">

      {/* Breadcrumb */}
      <div className="flex items-center gap-1 flex-1 min-w-0 overflow-hidden">
        <button
          className="text-sm text-blue-400 hover:text-blue-300 transition-colors font-medium whitespace-nowrap"
          onClick={() => setCurrentFolder(null)}
        >
          {sectionLabel}
        </button>

        {breadcrumb.map((crumb: { id: string; name: string }) => (
          <span key={crumb.id} className="flex items-center gap-1 min-w-0">
            <ChevronRight size={13} className="text-slate-600 flex-shrink-0" />
            <button
              className="text-sm text-slate-300 hover:text-slate-100 truncate transition-colors"
              onClick={() => setCurrentFolder(crumb.id)}
            >
              {crumb.name}
            </button>
          </span>
        ))}
      </div>

      {/* Actions — only show on drive section */}
      {isDrive && (
        <div className="flex items-center gap-1.5 flex-shrink-0">

          {/* New button */}
          <div className="relative">
            <button
              className="btn btn-primary text-xs gap-1.5"
              onClick={() => { setShowNewMenu((v) => !v); setShowSort(false); }}
            >
              <Plus size={14} /> New
            </button>

            {showNewMenu && (
              <>
                <div
                  className="fixed inset-0"
                  style={{ zIndex: 9998 }}
                  onClick={() => setShowNewMenu(false)}
                />
                <div
                  className="absolute left-0 top-9 w-44 bg-surface-800 border border-surface-500 rounded-xl shadow-2xl p-1.5 animate-fade-in"
                  style={{ zIndex: 9999 }}
                >
                  {creatingFolder ? (
                    <div className="p-2">
                      <input
                        autoFocus
                        className="input text-xs mb-2"
                        placeholder="Folder name"
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCreateFolder();
                          if (e.key === 'Escape') setCreatingFolder(false);
                        }}
                      />
                      <div className="flex gap-1">
                        <button className="btn btn-primary text-xs flex-1" onClick={handleCreateFolder}>
                          Create
                        </button>
                        <button className="btn btn-ghost text-xs" onClick={() => setCreatingFolder(false)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-surface-700 transition-colors"
                        onClick={() => setCreatingFolder(true)}
                      >
                        <FolderPlus size={14} className="text-blue-400" />
                        New folder
                      </button>
                      <button
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-surface-700 transition-colors"
                        onClick={() => { open(); setShowNewMenu(false); }}
                      >
                        <Upload size={14} className="text-green-400" />
                        Upload file
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Sort */}
          <div className="relative">
            <button
              className="btn btn-ghost text-xs gap-1"
              onClick={() => { setShowSort((v) => !v); setShowNewMenu(false); }}
            >
              <SortAsc size={14} />
              {SORT_OPTIONS.find((s) => s.key === sortBy)?.label}
            </button>
            {showSort && (
              <>
                <div
                  className="fixed inset-0"
                  style={{ zIndex: 9998 }}
                  onClick={() => setShowSort(false)}
                />
                <div
                  className="absolute right-0 top-9 w-40 bg-surface-800 border border-surface-500 rounded-xl shadow-2xl p-1 animate-fade-in"
                  style={{ zIndex: 9999 }}
                >
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      className={cn(
                        'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                        sortBy === opt.key
                          ? 'text-blue-400 bg-blue-950/30'
                          : 'text-slate-300 hover:bg-surface-700'
                      )}
                      onClick={() => { setSortBy(opt.key); setShowSort(false); }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* View toggle */}
          <div className="flex bg-surface-700 rounded-lg p-0.5 gap-0.5">
            <button
              className={cn(
                'p-1.5 rounded-md transition-colors',
                viewMode === 'grid' ? 'bg-surface-500 text-slate-200' : 'text-slate-500 hover:text-slate-300'
              )}
              onClick={() => setViewMode('grid')}
            >
              <Grid3X3 size={14} />
            </button>
            <button
              className={cn(
                'p-1.5 rounded-md transition-colors',
                viewMode === 'list' ? 'bg-surface-500 text-slate-200' : 'text-slate-500 hover:text-slate-300'
              )}
              onClick={() => setViewMode('list')}
            >
              <List size={14} />
            </button>
          </div>
        </div>
      )}

      <input {...getInputProps()} />
    </div>
  );
}