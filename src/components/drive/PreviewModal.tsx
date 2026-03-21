'use client';

import { Download, X, Eye } from 'lucide-react';
import { formatFileSize } from '@/lib/utils';
import type { DriveFile } from '@/types';

interface PreviewModalProps {
  file: DriveFile;
  signedUrl: string;
  onClose: () => void;
}

export function PreviewModal({ file, signedUrl, onClose }: PreviewModalProps) {
  const isImage = Boolean(file.mimeType && file.mimeType.startsWith('image/'));
  const isPdf = Boolean(file.mimeType && file.mimeType.includes('pdf'));
  const isVideo = Boolean(file.mimeType && file.mimeType.startsWith('video/'));
  const isAudio = Boolean(file.mimeType && file.mimeType.startsWith('audio/'));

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
            <img
              src={signedUrl}
              alt={file.name}
              className="max-w-full object-contain rounded-lg"
              style={{ maxHeight: '75vh' }}
            />
          )}

          {isPdf && (
            <div className="text-center p-12">
              <p className="text-6xl mb-4">{"📄"}</p>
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
              <p className="text-5xl mb-4">{"🎵"}</p>
              <p className="text-slate-300 font-medium mb-6">{file.name}</p>
              <audio controls src={signedUrl} className="w-full max-w-md">
                Your browser does not support audio.
              </audio>
            </div>
          )}

          {!isImage && !isPdf && !isVideo && !isAudio && (
            <div className="text-center p-12">
              <p className="text-6xl mb-4">{"📄"}</p>
              <p className="text-slate-300 font-medium mb-2">{file.name}</p>
              <p className="text-slate-500 text-sm mb-6">
                Preview not available for this file type.
              </p>
              
                href={signedUrl}
                download={file.name}
                className="btn btn-primary gap-2"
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
