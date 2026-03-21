'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FolderOpen, Search, Check } from 'lucide-react';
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
import { PreviewModal } from './PreviewModal';
import { RenameModal } from '@/components/modals/RenameModal';
import { ShareModal } from '@/components/modals/ShareModal';
import { cn } from '@/lib/utils';
import type { DriveFile, Folder } from '@/types';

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

  const { data: rootData, isLoading: rootLoading } = useFolderContents(null);
  const { data: folderData, isLoading: folderLoading } = useFolderContents(
    currentFolderId ?? null
  );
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

  function sortList<T extends { name: string; updatedAt: string; sizeBytes?: number }>(
    list: T[]
  ): T[] {
    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'date') {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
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

  async function openPreview(id: string) {
    try {
      const { data } = await filesApi.get(id);
      setPreview({ file: data.file, signedUrl: data.signedUrl });
    } catch (err) {
      console.error('Preview error:', err);
    }
  }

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

  const combinedItems = [
    ...sortedFolders.map((f) => ({ ...f, _type: 'folder' as const })),
    ...sortedFiles.map((f) => ({ ...f, _type: 'file' as const })),
  ];

  return (
    <div className="flex-1 overflow-y-auto relative" {...getRootProps()}>
      <input {...getDropInput()} />

      {copied && (
        <div
          className="fixed top-4 right-4 bg-green-900/90 border border-green-600 rounded-xl px-4 py-2.5 flex items-center gap-2 shadow-2xl"
          style={{ zIndex: 99999 }}
        >
          <Check size={14} className="text-green-400" />
          <span className="text-sm text-green-300">Public link copied!</span>
        </div>
      )}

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

        {isEmpty && !isLoading && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            {searchQuery ? (
              <>
                <Search size={40} className="text-slate-600 mb-4" />
                <p className="text-slate-400 font-medium">
                  No results for &ldquo;{searchQuery}&rdquo;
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

      {preview && (
        <PreviewModal
          file={preview.file}
          signedUrl={preview.signedUrl}
          onClose={() => setPreview(null)}
        />
      )}

      {renameModal && (
        <RenameModal
          id={renameModal.id}
          resourceType={renameModal.resourceType}
          currentName={renameModal.name}
          onClose={() => setRenameModal(null)}
        />
      )}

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
