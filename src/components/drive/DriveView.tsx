'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FolderOpen, Search, X, Download, Check } from 'lucide-react';
import { useDriveStore } from '@/store/driveStore';
import {
  useFolderContents,
  useStarred,
  useTrash,
  useSearch,
  useDeleteFile,
  useDeleteFolder,
  useRestoreItem,
  usePurgeItem,
  useToggleStar,
} from '@/hooks/useApi';
import { useUpload } from '@/hooks/useUpload';
import { filesApi, linkSharesApi } from '@/lib/api';
import { FolderCard, FileCard, ListRow } from './DriveItem';
import { RenameModal } from '@/components/modals/RenameModal';
import { ShareModal } from '@/components/modals/ShareModal';
import { cn, formatFileSize } from '@/lib/utils';
import type { DriveFile, Folder } from '@/types';

// ─────────────────────────────────────────────────────────────────────────────
// Preview Modal
// ─────────────────────────────────────────────────────────────────────────────
interface PreviewModalProps {
  file: DriveFile;
  signedUrl: string;
  onClose: () => void;
}

function PreviewModal({ file, signedUrl, onClose }: PreviewModalProps) {
  const isImage = Boolean(file.mimeType && file.mimeType.startsWith('image/'));
  const isPdf = Boolean(file.mimeType && file.mimeType.includes('pdf'));
  const isVideo = Boolean(file.mimeType && file.mimeType.startsWith('video/'));
  const isAudio = Boolean(file.mimeType && file.mimeType.startsWith('audio/'));
  const canPreview = isImage || isPdf || isVideo || isAudio;

  return (
    <div
      onClick={onClose}
      style={{ zIndex: 99999 }}
      className="fixed inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface-800 border border-surface-500 rounded-2xl shadow-2xl w-full max-w-4xl flex flex-col overflow-hidden"
        style={{ maxHeight: '90vh' }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-surface-500 flex-shrink-0">
          <p className="text-sm font-medium text-slate-200 truncate flex-1 mr-4">
            {file.name}
          </p>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xs text-slate-500">
              {formatFileSize(file.sizeBytes)}
            </span>
            <a
              href={signedUrl}
              download={file.name}
              onClick={(e) => e.stopPropagation()}
              className="btn btn-secondary text-xs"
            >
              <Download size={13} />
              Download
            </a>
            <button className="btn btn-ghost p-1.5" onClick={onClose}>
              <X size={16} />
            </button>
          </div>
        </div>
        <div
          className="flex-1 overflow-auto flex items-center justify-center p-4"
          style={{ minHeight: 0 }}
        >
          {isImage && (
  <div className="text-center">
    <img
      src={signedUrl}
      alt={file.name}
      className="max-w-full object-contain rounded-lg"
      style={{ maxHeight: '75vh' }}
      onError={(e) => {
        const target = e.target as HTMLImageElement;
        target.style.display = 'none';
        target.nextElementSibling?.removeAttribute('style');
      }}
    />
    <div style={{ display: 'none' }} className="p-8">
      <p className="text-slate-500 text-sm mb-4">Could not load preview</p>
      <a href={signedUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary gap-2">
        <Eye size={14} /> Open in new tab
      </a>
    </div>
  </div>
)}
          {isPdf && (
  <div className="text-center p-12">
    <p className="text-6xl mb-4">📄</p>
    <p className="text-slate-300 font-medium mb-2">{file.name}</p>
    <p className="text-slate-500 text-sm mb-6">
      Click below to open the PDF in a new tab.
    </p>
    
      href={signedUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="btn btn-primary gap-2"
    >
      <Eye size={14} />
      Open PDF
    </a>
  </div>
)}
          {isVideo && (
            <video
              controls
              src={signedUrl}
              className="max-w-full rounded-lg"
              style={{ maxHeight: '75vh' }}
            >
              Your browser does not support video.
            </video>
          )}
          {isAudio && (
            <div className="text-center p-8">
              <p className="text-5xl mb-4">🎵</p>
              <p className="text-slate-300 font-medium mb-6">{file.name}</p>
              <audio controls src={signedUrl} className="w-full max-w-md">
                Your browser does not support audio.
              </audio>
            </div>
          )}
          {!canPreview && (
            <div className="text-center p-12">
              <p className="text-6xl mb-4">📄</p>
              <p className="text-slate-300 font-medium mb-2">{file.name}</p>
              <p className="text-slate-500 text-sm mb-6">
                Preview not available for this file type.
              </p>
              <a
                href={signedUrl}
                download={file.name}
                className="btn btn-primary"
              >
                <Download size={14} />
                Download file
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────
// Drive View
// ─────────────────────────────────────────────────────────────────────────────
export function DriveView() {
  const {
    currentFolderId,
    section,
    viewMode,
    sortBy,
    searchQuery,
    selectedId,
    setSelected,
    setCurrentFolder,
  } = useDriveStore();

  const { data: rootData, isLoading: rootLoading } =
    useFolderContents(null);
  const { data: folderData, isLoading: folderLoading } =
    useFolderContents(currentFolderId ?? null);
  const { data: starredData } = useStarred();
  const { data: trashData } = useTrash();
  const { data: searchResults } = useSearch(searchQuery);

  const deleteFile = useDeleteFile();
  const deleteFolder = useDeleteFolder();
  const restoreItem = useRestoreItem();
  const purgeItem = usePurgeItem();
  const toggleStar = useToggleStar();
  const { uploadFiles } = useUpload();

  const [renameModal, setRenameModal] = useState<{
    id: string;
    resourceType: 'file' | 'folder';
    name: string;
  } | null>(null);

  const [shareModal, setShareModal] = useState<{
    id: string;
    resourceType: 'file' | 'folder';
  } | null>(null);

  const [preview, setPreview] = useState<{
    file: DriveFile;
    signedUrl: string;
  } | null>(null);

  const [copied, setCopied] = useState(false);

  const { getRootProps, getInputProps: getDropInput, isDragActive } = useDropzone({
    onDrop: (accepted) => uploadFiles(accepted),
    noClick: true,
    noKeyboard: true,
  });

  // ── Get items for current view ──────────────────────────────────────────────
  function getItems(): { folders: Folder[]; files: DriveFile[] } {
    if (searchQuery.length >= 2 && searchResults) {
      return {
        folders: searchResults
          .filter((r: { type: string }) => r.type === 'folder')
          .map((r: { item: Folder }) => r.item),
        files: searchResults
          .filter((r: { type: string }) => r.type === 'file')
          .map((r: { item: DriveFile }) => r.item),
      };
    }

    if (section === 'starred') {
      return {
        folders: (starredData?.folders ?? []) as Folder[],
        files: (starredData?.files ?? []) as DriveFile[],
      };
    }

    if (section === 'trash') {
      return {
        folders: (trashData?.folders ?? []) as Folder[],
        files: (trashData?.files ?? []) as DriveFile[],
      };
    }

    if (currentFolderId) {
      return {
        folders: (folderData?.children?.folders ?? []) as Folder[],
        files: (folderData?.children?.files ?? []) as DriveFile[],
      };
    }

    return {
      folders: (rootData?.folders ?? []) as Folder[],
      files: (rootData?.files ?? []) as DriveFile[],
    };
  }

  // ── Sort ────────────────────────────────────────────────────────────────────
  function sortList<T extends { name: string; updatedAt: string; sizeBytes?: number }>(
    list: T[]
  ): T[] {
    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'date') {
        return (
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      }
      if (sortBy === 'size') return (b.sizeBytes ?? 0) - (a.sizeBytes ?? 0);
      return 0;
    });
  }

  const { folders, files } = getItems();
  const sortedFolders = sortList(folders);
  const sortedFiles = sortList(files);
  const isLoading = currentFolderId ? folderLoading : rootLoading;
  const isEmpty =
    !isLoading && sortedFolders.length === 0 && sortedFiles.length === 0;
  const isTrash = section === 'trash';

  // ── Open preview ────────────────────────────────────────────────────────────
  async function openPreview(id: string) {
    try {
      const { data } = await filesApi.get(id);
      setPreview({ file: data.file, signedUrl: data.signedUrl });
    } catch (err) {
      console.error('Preview error:', err);
    }
  }

  // ── Copy public link ────────────────────────────────────────────────────────
  async function copyLink(resourceType: string, resourceId: string) {
    try {
      const { data } = await linkSharesApi.create({ resourceType, resourceId });
      const link =
        data.link ??
        `${window.location.origin}/shared/${data.linkShare?.token}`;
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      console.error('Link error:', err);
    }
  }

  // ── Handle all item actions ─────────────────────────────────────────────────
  const handleAction = useCallback(
    async (
      action: string,
      id: string,
      type: 'file' | 'folder',
      name?: string
    ) => {
      if (action === 'open' || action === 'preview') {
        if (type === 'file') await openPreview(id);
        return;
      }

      if (action === 'download') {
        try {
          const { data } = await filesApi.get(id);
          if (data.signedUrl) {
            const a = document.createElement('a');
            a.href = data.signedUrl;
            a.download = name ?? 'download';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
          }
        } catch (err) {
          console.error('Download error:', err);
        }
        return;
      }

      if (action === 'link') {
        await copyLink(type, id);
        return;
      }

      if (action === 'rename') {
        setRenameModal({ id, resourceType: type, name: name ?? '' });
        return;
      }

      if (action === 'share') {
        setShareModal({ id, resourceType: type });
        return;
      }

      if (action === 'star') {
        await toggleStar.mutateAsync({
          resourceType: type,
          resourceId: id,
          starred: false,
        });
        return;
      }

      if (action === 'delete') {
        if (type === 'file') await deleteFile.mutateAsync(id);
        else await deleteFolder.mutateAsync(id);
        return;
      }

      if (action === 'restore') {
        await restoreItem.mutateAsync({ resourceType: type, resourceId: id });
        return;
      }

      if (action === 'purge') {
        await purgeItem.mutateAsync({ resourceType: type, resourceId: id });
        return;
      }
    },
    [deleteFile, deleteFolder, restoreItem, purgeItem, toggleStar]
  );

  // ── Combined list for list view ─────────────────────────────────────────────
  const combinedItems = [
    ...sortedFolders.map((f) => ({ ...f, _type: 'folder' as const })),
    ...sortedFiles.map((f) => ({ ...f, _type: 'file' as const })),
  ];

  // ─────────────────────────────────────────────────────────────────────────────
  return (
   <div
  className="flex-1 overflow-y-auto relative"
  {...getRootProps()}
  onClick={() => useDriveStore.getState().closeContextMenu()}
>
      <input {...getDropInput()} />

      {/* Copied toast */}
      {copied && (
        <div
          className="fixed top-4 right-4 bg-green-900/90 border border-green-600 rounded-xl px-4 py-2.5 flex items-center gap-2 shadow-2xl animate-fade-in"
          style={{ zIndex: 99999 }}
        >
          <Check size={14} className="text-green-400" />
          <span className="text-sm text-green-300">
            Public link copied to clipboard!
          </span>
        </div>
      )}

      {/* Drag overlay */}
      {isDragActive && (
        <div
          className="absolute inset-0 bg-blue-950/80 border-2 border-dashed border-blue-500 rounded-xl m-4 flex items-center justify-center"
          style={{ zIndex: 50 }}
        >
          <div className="text-center">
            <Upload size={40} className="text-blue-400 mx-auto mb-3" />
            <p className="text-blue-300 font-semibold text-lg">
              Drop files to upload
            </p>
          </div>
        </div>
      )}

      <div className="p-5">

        {/* Loading skeleton */}
        {isLoading && (
          <div
            className={cn(
              'grid gap-3',
              viewMode === 'grid'
                ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'
                : 'grid-cols-1'
            )}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-surface-700 rounded-xl h-24 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Empty state */}
        {isEmpty && !isLoading && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            {searchQuery ? (
              <>
                <Search size={40} className="text-slate-600 mb-4" />
                <p className="text-slate-400 font-medium">
                  No results for &ldquo;{searchQuery}&rdquo;
                </p>
                <p className="text-slate-600 text-sm mt-1">
                  Try a different search term
                </p>
              </>
            ) : (
              <>
                <FolderOpen size={40} className="text-slate-600 mb-4" />
                <p className="text-slate-400 font-medium">
                  {isTrash ? 'Trash is empty' : 'This folder is empty'}
                </p>
                {!isTrash && (
                  <p className="text-slate-600 text-sm mt-1">
                    Drag files here or click New to upload
                  </p>
                )}
              </>
            )}
          </div>
        )}

        {/* Grid view */}
        {!isLoading && !isEmpty && viewMode === 'grid' && (
          <>
            {sortedFolders.length > 0 && (
              <section className="mb-6">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  Folders
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                  {sortedFolders.map((folder) => (
                    <FolderCard
                      key={folder.id}
                      folder={folder}
                      isSelected={selectedId === folder.id}
                      onSelect={() => setSelected(folder.id, 'folder')}
                      onOpen={() => setCurrentFolder(folder.id)}
                      onAction={(a) =>
                        handleAction(a, folder.id, 'folder', folder.name)
                      }
                      isTrash={isTrash}
                    />
                  ))}
                </div>
              </section>
            )}

            {sortedFiles.length > 0 && (
              <section>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  Files
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                  {sortedFiles.map((file) => (
                    <FileCard
                      key={file.id}
                      file={file}
                      isSelected={selectedId === file.id}
                      onSelect={() => setSelected(file.id, 'file')}
                      onAction={(a) =>
                        handleAction(a, file.id, 'file', file.name)
                      }
                      isTrash={isTrash}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* List view */}
        {!isLoading && !isEmpty && viewMode === 'list' && (
          <div>
            <div className="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-surface-500 mb-1">
              <div className="w-7" />
              <span className="flex-1">Name</span>
              <span className="w-20 text-right">Size</span>
              <span className="w-28 text-right">Modified</span>
              <div className="w-20" />
            </div>

            {combinedItems.map((item) => (
              <ListRow
                key={item.id}
                item={item}
                isSelected={selectedId === item.id}
                onSelect={() => setSelected(item.id, item._type)}
                onOpen={
                  item._type === 'folder'
                    ? () => setCurrentFolder(item.id)
                    : undefined
                }
                onAction={(a) =>
                  handleAction(a, item.id, item._type, item.name)
                }
                isTrash={isTrash}
              />
            ))}
          </div>
        )}
      </div>

      {/* Preview modal */}
      {preview && (
        <PreviewModal
          file={preview.file}
          signedUrl={preview.signedUrl}
          onClose={() => setPreview(null)}
        />
      )}

      {/* Rename modal */}
      {renameModal && (
        <RenameModal
          id={renameModal.id}
          resourceType={renameModal.resourceType}
          currentName={renameModal.name}
          onClose={() => setRenameModal(null)}
        />
      )}

      {/* Share modal */}
      {shareModal && (
        <ShareModal
          resourceId={shareModal.id}
          resourceType={shareModal.resourceType}
          onClose={() => setShareModal(null)}
        />
      )}
    </div>
  );
}
