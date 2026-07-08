export interface ScanDocument {
  id: string;
  title: string;
  ocrText: string;
  pages: string[]; // URIs
  folder: string;
  tags: string[];
  filter: ScanFilter;
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export type ScanFilter = 'original' | 'grayscale' | 'bw' | 'enhanced';

export const FILTER_LABELS: Record<ScanFilter, string> = {
  original: 'Original', grayscale: 'Grayscale', bw: 'Black & White', enhanced: 'Enhanced',
};

export interface ScanFolder {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export const DEFAULT_FOLDERS: ScanFolder[] = [
  { id: 'recents', name: 'Recents', icon: 'clock-outline', color: '#8B5CF6' },
  { id: 'documents', name: 'Documents', icon: 'file-document', color: '#3B82F6' },
  { id: 'receipts', name: 'Receipts', icon: 'receipt', color: '#10B981' },
  { id: 'id-cards', name: 'ID Cards', icon: 'card-account-details', color: '#F59E0B' },
  { id: 'notes', name: 'Notes', icon: 'note-text', color: '#EF4444' },
  { id: 'photos', name: 'Photos', icon: 'image', color: '#EC4899' },
];
