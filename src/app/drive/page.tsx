'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Eye, Download, Share2, Edit2, Trash2, RotateCcw, X,
} from 'lucide-react';
import { TopNav } from '@/components/layout/TopNav';
import { Sidebar } from '@/components/layout/Sidebar';
import { DriveToolbar } from '@/components/layout/DriveToolbar';
import { DriveView } from '@/components/drive/DriveView';
import { UploadBar } from '@/components/drive/UploadBar';
import { RenameModal } from '@/components/modals/RenameModal';
import { ShareModal } from '@/components/modals/ShareModal';
import { useAuthStore } from '@/store/authStore';
import { useDriveStore } from '@/store/driveStore';
import { filesApi, linkSharesApi, starsApi } from '@/lib/api';
import { useDeleteFile, useDeleteFolder, useRestoreItem, usePurgeItem } from '@/hooks/useApi';
import { useQueryClient } from '@tanstack/react-query';
import { cn } from '@/lib/utils';

// ── Menu Item ─────────────────────────────────────────────────────────────────
function MI({
  icon, label, onClick, danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      className={cn(
        'w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left',
        danger
          ? 'text-red-400 hover:bg-red-950/30'
          : 'text-slate-300 hover:bg-surface-700'
      )}
      onMouseDown={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {icon}
      {label}
    </button>
  );
}

// ── Global Context Menu ───────────────────────────────────────────────────────
function GlobalContextMenu() {
  const { contextMenu, closeContextMenu } = useDriveStore();
  const deleteFile = useDeleteFile();
  const deleteFolder = useDeleteFolder();
  const restoreItem = useRestoreItem();
  const purgeItem = usePurgeItem();
  const qc = useQueryClient();

  const [renameModal, setRenameModal] = useState<{
    id: string;
    resourceType: 'file' | 'folder';
    name: string;
  } | null>(null);

  const [shareModal, setShareModal] = useState<{
    id: string;
    resourceType: 'file' | 'folder';
  } | null>(null);

  const [copied, setCopied] = useState(false);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeContextMenu();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [closeContextMenu]);

  if (!contextMenu) return null;

  const { x, y, id, type, name, isTrash, isFile } = contextMenu;

  // Keep menu on screen
  const menuWidth = 200;
  const menuHeight = isTrash ? 100 : isFile ? 230 : 180;
  const finalX = x + menuWidth > window.innerWidth ? x - menuWidth : x;
  const finalY = y + menuHeight > window.innerHeight ? y - menuHeight : y;

  const handleAction = async (action: string) => {
    // Close menu first before any async work
    closeContextMenu();

    if (action === 'open') {
      try {
        const { data } = await filesApi.get(id);
        window.open(data.signedUrl, '_blank');
      } catch (err) {
        console.error('Open error:', err);
      }

    } else if (action === 'download') {
      try {
        const { data } = await filesApi.get(id);
        if (data.signedUrl) {
          const a = document.createElement('a');
          a.href = data.signedUrl;
          a.download = name;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
      } catch (err) {
        console.error('Download error:', err);
      }

    } else if (action === 'link') {
      try {
        const { data } = await linkSharesApi.create({
          resourceType: type,
          resourceId: id,
        });
        const link =
          data.link ??
          `${window.location.origin}/shared/${data.linkShare?.token}`;
        await navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      } catch (err) {
        console.error('Link error:', err);
      }

    } else if (action === 'star') {
      try {
        // Try to remove — if it works, it was starred (now unstarred)
        await starsApi.remove({ resourceType: type, resourceId: id });
      } catch {
        // Was not starred — add it
        try {
          await starsApi.add({ resourceType: type, resourceId: id });
        } catch (err) {
          console.error('Star error:', err);
        }
      }
      qc.invalidateQueries({ queryKey: ['stars'] });
      qc.invalidateQueries({ queryKey: ['folder'] });

    } else if (action === 'rename') {
      // Small delay so menu fully closes before modal opens
      setTimeout(() => {
        setRenameModal({ id, resourceType: type, name });
      }, 50);

    } else if (action === 'share') {
      setTimeout(() => {
        setShareModal({ id, resourceType: type });
      }, 50);

    } else if (action === 'delete') {
      if (type === 'file') await deleteFile.mutateAsync(id);
      else await deleteFolder.mutateAsync(id);

    } else if (action === 'restore') {
      await restoreItem.mutateAsync({ resourceType: type, resourceId: id });

    } else if (action === 'purge') {
      await purgeItem.mutateAsync({ resourceType: type, resourceId: id });
    }
  };

  return (
    <>
      {/* Backdrop — closes menu on outside click */}
      <div
        className="fixed inset-0"
        style={{ zIndex: 99998 }}
        onMouseDown={(e) => {
          e.stopPropagation();
          closeContextMenu();
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          closeContextMenu();
        }}
      />

      {/* Menu */}
      <div
        className="fixed bg-surface-800 border border-surface-500 rounded-xl shadow-2xl p-1.5 animate-fade-in"
        style={{
          top: finalY,
          left: finalX,
          zIndex: 99999,
          width: menuWidth,
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {isTrash ? (
          <>
            <MI
              icon={<RotateCcw size={13} />}
              label="Restore"
              onClick={() => handleAction('restore')}
            />
            <div className="h-px bg-surface-500 my-1" />
            <MI
              icon={<X size={13} />}
              label="Delete permanently"
              onClick={() => handleAction('purge')}
              danger
            />
          </>
        ) : (
          <>
            {isFile && (
              <>
                <MI
                  icon={<Eye size={13} />}
                  label="Open / Preview"
                  onClick={() => handleAction('open')}
                />
                <MI
                  icon={<Download size={13} />}
                  label="Download"
                  onClick={() => handleAction('download')}
                />
                <div className="h-px bg-surface-500 my-1" />
              </>
            )}
            <MI
              icon={<Share2 size={13} />}
              label="Share with user"
              onClick={() => handleAction('share')}
            />
            <MI
              icon={<Share2 size={13} className="text-green-400" />}
              label="Copy public link"
              onClick={() => handleAction('link')}
            />
            <div className="h-px bg-surface-500 my-1" />
            <MI
              icon={<Edit2 size={13} />}
              label="Rename"
              onClick={() => handleAction('rename')}
            />
            <div className="h-px bg-surface-500 my-1" />
            <MI
              icon={<Trash2 size={13} />}
              label="Move to trash"
              onClick={() => handleAction('delete')}
              danger
            />
          </>
        )}
      </div>

      {/* Copied toast */}
      {copied && (
        <div
          className="fixed top-4 right-4 bg-green-900/90 border border-green-600 rounded-xl px-4 py-2.5 flex items-center gap-2 shadow-2xl"
          style={{ zIndex: 99999 }}
        >
          <span className="text-sm text-green-300">✓ Public link copied!</span>
        </div>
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
    </>
  );
}

// ── Drive Page ────────────────────────────────────────────────────────────────
export default function DrivePage() {
  const { isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 animate-pulse" />
          <p className="text-sm text-slate-500">Loading NimbusCloud...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-surface-900 flex flex-col">
      <TopNav onMenuToggle={() => setSidebarOpen((v) => !v)} />
      <div className="flex flex-1 overflow-hidden">
        {sidebarOpen && <Sidebar />}
        <div className="flex flex-col flex-1 overflow-hidden">
          <DriveToolbar />
          <DriveView />
        </div>
      </div>
      <UploadBar />
      <GlobalContextMenu />
    </div>
  );
}