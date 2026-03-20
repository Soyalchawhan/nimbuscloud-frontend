'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { useUpdateFile, useUpdateFolder } from '@/hooks/useApi';

interface RenameModalProps {
  id: string;
  resourceType: 'file' | 'folder';
  currentName: string;
  onClose: () => void;
}

export function RenameModal({ id, resourceType, currentName, onClose }: RenameModalProps) {
  const [name, setName] = useState(currentName);
  const updateFile = useUpdateFile();
  const updateFolder = useUpdateFolder();
  const isLoading = updateFile.isPending || updateFolder.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name === currentName) return onClose();
    if (resourceType === 'file') {
      await updateFile.mutateAsync({ id, data: { name: name.trim() } });
    } else {
      await updateFolder.mutateAsync({ id, data: { name: name.trim() } });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      style={{ zIndex: 100000 }}
      onClick={onClose}
    >
      <div
        className="bg-surface-800 border border-surface-500 rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-fade-in"
        style={{ zIndex: 100001 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-100">
            Rename {resourceType}
          </h3>
          <button
            className="text-slate-500 hover:text-slate-300 transition-colors"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <input
            autoFocus
            className="input mb-4"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter new name"
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              className="btn btn-ghost text-sm"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary text-sm"
              disabled={isLoading}
            >
              {isLoading ? 'Renaming...' : 'Rename'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}