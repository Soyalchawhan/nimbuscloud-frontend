import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { foldersApi, filesApi, sharesApi, linkSharesApi, starsApi, trashApi, searchApi } from '@/lib/api';

// ── Query Keys ────────────────────────────────────────────────────────────────
export const queryKeys = {
  folder: (id: string | null) => ['folder', id] as const,
  file: (id: string) => ['file', id] as const,
  shares: (type: string, id: string) => ['shares', type, id] as const,
  linkShares: (type: string, id: string) => ['linkShares', type, id] as const,
  stars: () => ['stars'] as const,
  trash: () => ['trash'] as const,
  search: (q: string) => ['search', q] as const,
};

// ── Folder Hooks ──────────────────────────────────────────────────────────────
export const useFolderContents = (folderId: string | null) =>
  useQuery({
    queryKey: queryKeys.folder(folderId),
    queryFn: () => folderId ? foldersApi.get(folderId) : foldersApi.root(),
    select: (res) => res.data,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
export const useCreateFolder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; parentId?: string | null }) =>
      foldersApi.create(data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.folder(vars.parentId ?? null) });
    },
  });
};

export const useUpdateFolder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name?: string; parentId?: string | null } }) =>
      foldersApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['folder'] });
    },
  });
};

export const useDeleteFolder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => foldersApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['folder'] });
      qc.invalidateQueries({ queryKey: queryKeys.trash() });
    },
  });
};

// ── File Hooks ────────────────────────────────────────────────────────────────
export const useFile = (id: string) =>
  useQuery({
    queryKey: queryKeys.file(id),
    queryFn: () => filesApi.get(id),
    select: (res) => res.data,
    enabled: !!id,
  });

export const useUpdateFile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name?: string; folderId?: string | null } }) =>
      filesApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['folder'] });
    },
  });
};

export const useDeleteFile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => filesApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['folder'] });
      qc.invalidateQueries({ queryKey: queryKeys.trash() });
    },
  });
};

// ── Share Hooks ───────────────────────────────────────────────────────────────
export const useShares = (resourceType: string, resourceId: string) =>
  useQuery({
    queryKey: queryKeys.shares(resourceType, resourceId),
    queryFn: () => sharesApi.list(resourceType, resourceId),
    select: (res) => res.data.shares,
    enabled: !!resourceId,
  });

export const useCreateShare = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { resourceType: string; resourceId: string; granteeUserId: string; role: string }) =>
      sharesApi.create(data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.shares(vars.resourceType, vars.resourceId) });
    },
  });
};

export const useRevokeShare = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sharesApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['shares'] });
    },
  });
};

// ── Link Share Hooks ──────────────────────────────────────────────────────────
export const useLinkShares = (resourceType: string, resourceId: string) =>
  useQuery({
    queryKey: queryKeys.linkShares(resourceType, resourceId),
    queryFn: () => linkSharesApi.list(resourceType, resourceId),
    select: (res) => res.data.linkShares,
    enabled: !!resourceId,
  });

export const useCreateLinkShare = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { resourceType: string; resourceId: string; expiresAt?: string; password?: string }) =>
      linkSharesApi.create(data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.linkShares(vars.resourceType, vars.resourceId) });
    },
  });
};

// ── Stars Hooks ───────────────────────────────────────────────────────────────
export const useStarred = () =>
  useQuery({
    queryKey: queryKeys.stars(),
    queryFn: () => starsApi.list(),
    select: (res) => res.data,
    staleTime: 60_000,
  });

export const useToggleStar = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ resourceType, resourceId, starred }: {
      resourceType: string;
      resourceId: string;
      starred: boolean;
    }) =>
      starred
        ? starsApi.remove({ resourceType, resourceId })
        : starsApi.add({ resourceType, resourceId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.stars() });
      qc.invalidateQueries({ queryKey: ['folder'] });
    },
  });
};

// ── Trash Hooks ───────────────────────────────────────────────────────────────
export const useTrash = () =>
  useQuery({
    queryKey: queryKeys.trash(),
    queryFn: () => trashApi.list(),
    select: (res) => res.data,
  });

export const useRestoreItem = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { resourceType: string; resourceId: string }) =>
      trashApi.restore(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.trash() });
      qc.invalidateQueries({ queryKey: ['folder'] });
    },
  });
};

export const usePurgeItem = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ resourceType, resourceId }: { resourceType: string; resourceId: string }) =>
      trashApi.purge(resourceType, resourceId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.trash() });
    },
  });
};

// ── Search Hooks ──────────────────────────────────────────────────────────────
export const useSearch = (q: string) =>
  useQuery({
    queryKey: queryKeys.search(q),
    queryFn: () => searchApi.search(q),
    select: (res) => res.data.results,
    enabled: q.length >= 2,
    staleTime: 15_000,
  });
