'use client';

import { useState } from 'react';
import { X, UserPlus, Trash2 } from 'lucide-react';
import { useShares, useCreateShare, useRevokeShare } from '@/hooks/useApi';
import type { Share } from '@/types';

interface ShareModalProps {
  resourceId: string;
  resourceType: 'file' | 'folder';
  onClose: () => void;
}

export function ShareModal({ resourceId, resourceType, onClose }: ShareModalProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'viewer' | 'editor'>('viewer');
  const [userId, setUserId] = useState('');

  const { data: shares = [], isLoading } = useShares(resourceType, resourceId);
  const createShare = useCreateShare();
  const revokeShare = useRevokeShare();

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId.trim()) return;
    await createShare.mutateAsync({
      resourceType,
      resourceId,
      granteeUserId: userId.trim(),
      role,
    });
    setUserId('');
    setEmail('');
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      style={{ zIndex: 100000 }}
      onClick={onClose}
    >
      <div
        className="bg-surface-800 border border-surface-500 rounded-2xl p-6 w-full max-w-md shadow-2xl animate-fade-in"
        style={{ zIndex: 100001 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-semibold text-slate-100">
              Share {resourceType}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage who has access
            </p>
          </div>
          <button
            className="text-slate-500 hover:text-slate-300 transition-colors"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        {/* Add user form */}
        <form onSubmit={handleShare} className="mb-5">
          <div className="flex gap-2 mb-2">
            <input
              className="input flex-1 text-sm"
              placeholder="User email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <select
              className="input w-24 text-sm"
              value={role}
              onChange={(e) => setRole(e.target.value as 'viewer' | 'editor')}
            >
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
            </select>
          </div>
          <input
            className="input text-sm mb-2"
            placeholder="User ID (UUID)"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          />
          <button
            type="submit"
            className="btn btn-primary text-sm w-full gap-2"
            disabled={!userId || createShare.isPending}
          >
            <UserPlus size={14} />
            {createShare.isPending ? 'Sharing...' : 'Share'}
          </button>
        </form>

        {/* People with access */}
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            People with access
          </p>
          {isLoading && (
            <p className="text-xs text-slate-500">Loading...</p>
          )}
          {!isLoading && shares.length === 0 && (
            <p className="text-xs text-slate-600">No one else has access</p>
          )}
          {shares.map((share: Share) => (
            <div
              key={share.id}
              className="flex items-center gap-3 py-2 border-b border-surface-500 last:border-0"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-xs font-semibold text-white flex-shrink-0">
                {share.granteeName?.[0]?.toUpperCase() ?? '?'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-200 truncate">
                  {share.granteeName}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {share.granteeEmail}
                </p>
              </div>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  share.role === 'editor'
                    ? 'bg-blue-950/50 text-blue-400'
                    : 'bg-surface-600 text-slate-400'
                }`}
              >
                {share.role}
              </span>
              <button
                className="text-slate-600 hover:text-red-400 transition-colors p-1"
                onClick={() => revokeShare.mutate(share.id)}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}