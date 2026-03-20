'use client';

import { Check, X, Loader2 } from 'lucide-react';
import { useDriveStore } from '@/store/driveStore';
import { cn } from '@/lib/utils';

export function UploadBar() {
  const { uploads, removeUpload } = useDriveStore();
  if (uploads.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 w-72">
      {uploads.map((task) => (
        <div
          key={task.id}
          className="bg-surface-800 border border-surface-500 rounded-xl p-3.5 shadow-2xl animate-slide-up"
        >
          <div className="flex items-center gap-2.5 mb-2">
            {task.status === 'uploading' && (
              <Loader2 size={14} className="text-blue-400 animate-spin flex-shrink-0" />
            )}
            {task.status === 'done' && (
              <div className="w-4 h-4 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center flex-shrink-0">
                <Check size={9} className="text-green-400" />
              </div>
            )}
            {task.status === 'error' && (
              <div className="w-4 h-4 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center flex-shrink-0">
                <X size={9} className="text-red-400" />
              </div>
            )}
            <p className="text-xs text-slate-300 truncate flex-1">{task.name}</p>
            <span className="text-xs text-slate-500 flex-shrink-0">{task.progress}%</span>
            {task.status !== 'uploading' && (
              <button
                className="text-slate-600 hover:text-slate-400 transition-colors"
                onClick={() => removeUpload(task.id)}
              >
                <X size={12} />
              </button>
            )}
          </div>

          <div className="h-1 bg-surface-500 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-300',
                task.status === 'done' ? 'bg-green-500' :
                task.status === 'error' ? 'bg-red-500' :
                'bg-gradient-to-r from-blue-500 to-violet-500'
              )}
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
