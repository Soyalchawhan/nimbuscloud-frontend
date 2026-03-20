'use client';

import { useState, useEffect } from 'react';
import { Lock, Download, Cloud } from 'lucide-react';
import { linkSharesApi } from '@/lib/api';
import { formatFileSize, getFileEmoji } from '@/lib/utils';

interface SharedPageProps {
  params: { token: string };
}

export default function SharedPage({ params }: SharedPageProps) {
  const [passwordRequired, setPasswordRequired] = useState(false);
  const [password, setPassword] = useState('');
  const [data, setData] = useState<{
    resourceType: string;
    resourceName: string;
    signedUrl?: string;
  } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const resolve = async (pwd?: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await linkSharesApi.resolve(params.token, pwd);
      setData(res.data);
      setPasswordRequired(false);
    } catch (err: unknown) {
      const code = (err as { response?: { data?: { error?: { code?: string } } } })?.response?.data?.error?.code;
      if (code === 'PASSWORD_REQUIRED' || code === 'WRONG_PASSWORD') {
        setPasswordRequired(true);
        if (code === 'WRONG_PASSWORD') setError('Incorrect password. Try again.');
      } else if (code === 'LINK_EXPIRED') {
        setError('This link has expired.');
      } else {
        setError('Link not found or invalid.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { resolve(); }, []);

  return (
    <div className="min-h-screen bg-surface-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-8">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
            <Cloud size={16} className="text-white" />
          </div>
          <span className="font-bold text-slate-100">NimbusCloud</span>
        </div>

        <div className="bg-surface-800 border border-surface-500 rounded-2xl p-6 shadow-2xl text-center">
          {loading && (
            <div className="py-8">
              <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mx-auto" />
              <p className="text-sm text-slate-500 mt-3">Loading…</p>
            </div>
          )}

          {!loading && error && !passwordRequired && (
            <div className="py-6">
              <p className="text-4xl mb-3">🔒</p>
              <p className="font-semibold text-slate-200 mb-1">Link unavailable</p>
              <p className="text-sm text-slate-500">{error}</p>
            </div>
          )}

          {!loading && passwordRequired && (
            <div className="py-4">
              <Lock size={32} className="text-slate-400 mx-auto mb-3" />
              <p className="font-semibold text-slate-200 mb-1">Password required</p>
              <p className="text-sm text-slate-500 mb-4">This link is password protected</p>
              {error && <p className="text-xs text-red-400 mb-3">{error}</p>}
              <input
                type="password"
                className="input mb-3"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && resolve(password)}
              />
              <button className="btn btn-primary w-full justify-center" onClick={() => resolve(password)}>
                Unlock
              </button>
            </div>
          )}

          {!loading && data && (
            <div className="py-4">
              <p className="text-5xl mb-3">{getFileEmoji(data.resourceType)}</p>
              <p className="font-semibold text-slate-100 mb-1 text-lg">{data.resourceName}</p>
              <p className="text-xs text-slate-500 mb-5 capitalize">{data.resourceType}</p>

              {data.signedUrl && (
                <a
                  href={data.signedUrl}
                  download={data.resourceName}
                  className="btn btn-primary w-full justify-center gap-2"
                >
                  <Download size={15} />
                  Download file
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
