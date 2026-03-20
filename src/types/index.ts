export interface User {
  id: string;
  email: string;
  name: string;
  imageUrl?: string;
  provider: string;
  createdAt: string;
}

export interface Folder {
  id: string;
  name: string;
  ownerId: string;
  parentId: string | null;
  isDeleted: boolean;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  folderId: string | null;
  status: 'uploading' | 'ready' | 'error';
  isDeleted: boolean;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FileVersion {
  id: string;
  fileId: string;
  versionNumber: number;
  storageKey: string;
  sizeBytes: number;
  createdAt: string;
}

export interface Share {
  id: string;
  resourceType: 'file' | 'folder';
  resourceId: string;
  granteeUserId: string;
  granteeName: string;
  granteeEmail: string;
  role: 'viewer' | 'editor';
  createdAt: string;
}

export interface LinkShare {
  id: string;
  resourceType: 'file' | 'folder';
  resourceId: string;
  token: string;
  role: 'viewer';
  hasPassword: boolean;
  expiresAt?: string;
  createdAt: string;
}

export interface BreadcrumbItem {
  id: string;
  name: string;
}

export interface FolderContents {
  folder: Folder;
  children: {
    folders: Folder[];
    files: DriveFile[];
  };
  path: BreadcrumbItem[];
}

export type SortBy = 'name' | 'size' | 'date';
export type ViewMode = 'grid' | 'list';
export type DriveSection = 'drive' | 'shared' | 'starred' | 'recent' | 'trash';

export interface UploadTask {
  id: string;
  name: string;
  progress: number;
  status: 'uploading' | 'done' | 'error';
}
