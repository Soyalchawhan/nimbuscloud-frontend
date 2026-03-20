import { create } from 'zustand';
import type { DriveSection, SortBy, UploadTask, ViewMode } from '@/types';

interface ContextMenuState {
  x: number;
  y: number;
  id: string;
  type: 'file' | 'folder';
  name: string;
  isTrash: boolean;
  isFile: boolean;
}

interface DriveState {
  currentFolderId: string | null;
  section: DriveSection;
  viewMode: ViewMode;
  sortBy: SortBy;
  searchQuery: string;
  selectedId: string | null;
  selectedType: 'file' | 'folder' | null;
  uploads: UploadTask[];
  contextMenu: ContextMenuState | null;

  setCurrentFolder: (id: string | null) => void;
  setSection: (section: DriveSection) => void;
  setViewMode: (mode: ViewMode) => void;
  setSortBy: (sort: SortBy) => void;
  setSearchQuery: (q: string) => void;
  setSelected: (id: string | null, type: 'file' | 'folder' | null) => void;
  openContextMenu: (state: ContextMenuState) => void;
  closeContextMenu: () => void;
  addUpload: (task: UploadTask) => void;
  updateUpload: (id: string, updates: Partial<UploadTask>) => void;
  removeUpload: (id: string) => void;
}

export const useDriveStore = create<DriveState>((set) => ({
  currentFolderId: null,
  section: 'drive',
  viewMode: 'grid',
  sortBy: 'name',
  searchQuery: '',
  selectedId: null,
  selectedType: null,
  uploads: [],
  contextMenu: null,

  setCurrentFolder: (id) => set({ currentFolderId: id }),
  setSection: (section) => set({ section, currentFolderId: null, selectedId: null }),
  setViewMode: (viewMode) => set({ viewMode }),
  setSortBy: (sortBy) => set({ sortBy }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelected: (selectedId, selectedType) => set({ selectedId, selectedType }),
  openContextMenu: (contextMenu) => set({ contextMenu }),
  closeContextMenu: () => set({ contextMenu: null }),

  addUpload: (task) =>
    set((state) => ({ uploads: [...state.uploads, task] })),
  updateUpload: (id, updates) =>
    set((state) => ({
      uploads: state.uploads.map((u) => (u.id === id ? { ...u, ...updates } : u)),
    })),
  removeUpload: (id) =>
    set((state) => ({ uploads: state.uploads.filter((u) => u.id !== id) })),
}));