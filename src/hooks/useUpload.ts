import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { filesApi } from '@/lib/api';
import { useDriveStore } from '@/store/driveStore';
import { queryKeys } from './useApi';

export const useUpload = () => {
  const { currentFolderId, addUpload, updateUpload, removeUpload } = useDriveStore();
  const qc = useQueryClient();

  const uploadFile = useCallback(async (file: File) => {
    const taskId = Math.random().toString(36).slice(2, 10);
    const folderId = currentFolderId;

    addUpload({ id: taskId, name: file.name, progress: 0, status: 'uploading' });

    try {
      // Step 1 — Init
      const { data: initData } = await filesApi.init({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        folderId: folderId,
      });

      const { file: fileRecord, upload } = initData;
      updateUpload(taskId, { progress: 15 });

      // Step 2 — Upload raw bytes
      const uploadUrl = upload.parts[0].url;

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const pct = 15 + Math.round((e.loaded / e.total) * 75);
            updateUpload(taskId, { progress: pct });
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            reject(new Error(`Upload failed: ${xhr.status} ${xhr.responseText}`));
          }
        });

        xhr.addEventListener('error', () => reject(new Error('Network error')));
        xhr.timeout = 10 * 60 * 1000;
        xhr.addEventListener('timeout', () => reject(new Error('Timeout')));

        xhr.open('PUT', uploadUrl);
        xhr.send(file);
      });

      updateUpload(taskId, { progress: 95 });

      // Step 3 — Complete
      await filesApi.complete({
        fileId: fileRecord.id,
        parts: [{ partNumber: 1, etag: 'local-etag-1' }],
      });

      updateUpload(taskId, { progress: 100, status: 'done' });

// Refresh all folder queries so file appears immediately
await qc.invalidateQueries({ queryKey: ['folder'] });
await qc.refetchQueries({ queryKey: queryKeys.folder(folderId) });
await qc.refetchQueries({ queryKey: queryKeys.folder(null) });

      console.log(`✅ Upload complete: ${file.name} → folder: ${folderId ?? 'root'}`);
      setTimeout(() => removeUpload(taskId), 2500);

    } catch (err) {
      console.error('Upload failed:', err);
      updateUpload(taskId, { status: 'error' });
      setTimeout(() => removeUpload(taskId), 4000);
    }
  }, [currentFolderId, addUpload, updateUpload, removeUpload, qc]);

  const uploadFiles = useCallback((files: File[]) => {
    files.forEach((f) => uploadFile(f));
  }, [uploadFile]);

  return { uploadFiles };
};