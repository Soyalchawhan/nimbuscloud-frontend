'use client';

import { useState } from 'react';
import { X, Link, Copy, Check } from 'lucide-react';
import { useLinkShares, useCreateLinkShare } from '@/hooks/useApi';
import { formatDate } from '@/lib/utils';
import type { LinkShare } from '@/types';

interface LinkModalProps {
  resourceId: string;
  resourceType: 'file' | 'folder';
  onClose: () => void;
}

export function LinkModal({ resourceId, resourceType, onClose }: LinkModalProps) {
  const [expiresAt, setExpiresAt] = useState('');
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  const { data: links = [] } = useLinkShares(resourceType, resourceId);
  const createLink = useCreateLinkShare();

  const handleCreate = async () => {
    await createLink.mutateAsync({
      resourceType,
      resourceId,
      expiresAt: expiresAt || undefined,
      password: password || undefined,
    });
    setExpiresAt('');
    setPassword('');
  };

  const copyToClipboard = async (token: string) => {
    const url = `${window.location.origin}/shared/${token}`;
    await navigator.clipboard.writeText(url);
    setCopied(token);
    setTimeout(() => setCopied(null), 2000);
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
            <h3 className="font-semibold text-slate-100">Public link</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Anyone with the link can view
            </p>
          </div>
          <button
            className="text-slate-500 hover:text-slate-300 transition-colors"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        {/* Create link form */}
        <div className="space-y-2 mb-5">
          <input
            type="datetime-local"
            className="input text-sm"
            placeholder="Expiry (optional)"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
          />
          <input
            type="password"
            className="input text-sm"
            placeholder="Password (optional)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            className="btn btn-primary w-full text-sm gap-2"
            onClick={handleCreate}
            disabled={createLink.isPending}
          >
            <Link size={14} />
            {createLink.isPending ? 'Creating...' : 'Create link'}
          </button>
        </div>

        {/* Existing links */}
        {links.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Active links
            </p>
            <div className="space-y-2">
              {links.map((link: LinkShare) => (
                <div
                  key={link.id}
                  className="bg-surface-700 rounded-xl p-3 flex items-center gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono text-slate-400 truncate">
                      {link.token.slice(0, 20)}...
                    </p>
                    <div className="flex gap-2 mt-1">
                      {link.hasPassword && (
                        <span className="text-[10px] bg-yellow-950/40 text-yellow-400 px-1.5 py-0.5 rounded-full">
                          password
                        </span>
                      )}
                      {link.expiresAt ? (
                        <span className="text-[10px] text-slate-500">
                          Expires {formatDate(link.expiresAt)}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500">
                          No expiry
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    className="p-1.5 rounded-lg hover:bg-surface-500 text-slate-400 hover:text-green-400 transition-colors"
                    onClick={() => copyToClipboard(link.token)}
                  >
                    {copied === link.token
                      ? <Check size={13} className="text-green-400" />
                      : <Copy size={13} />
                    }
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}