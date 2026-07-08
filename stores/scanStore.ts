import { create } from 'zustand';
import { ScanDocument, ScanFilter } from '../types';
import { generateId, mockOCR } from '../utils/helpers';

const MOCK_SCANS: ScanDocument[] = [
  {
    id: '1', title: 'Q1 Invoice', ocrText: 'Invoice #12345\nDate: January 15, 2026\nAmount: $1,250.00\nDescription: Professional services', pages: ['mock://page1.jpg'], folder: 'receipts',
    tags: ['invoice', 'payment'], filter: 'enhanced', isFavorite: true, createdAt: Date.now() - 86400000 * 5, updatedAt: Date.now() - 3600000,
  },
  {
    id: '2', title: 'Meeting Notes', ocrText: 'Meeting Notes\nQ1 Planning Session\nAction Items:\n1. Review budget\n2. Update timeline\n3. Schedule follow-up', pages: ['mock://page2.jpg'], folder: 'notes',
    tags: ['meeting', 'planning'], filter: 'original', isFavorite: false, createdAt: Date.now() - 86400000 * 3, updatedAt: Date.now() - 86400000 * 2,
  },
  {
    id: '3', title: 'Business Card - Jane', ocrText: 'JANE WILLIAMS\nSenior Product Manager\nTechCorp Inc.\nEmail: jane@techcorp.com\nPhone: (555) 234-5678', pages: ['mock://page3.jpg'], folder: 'id-cards',
    tags: ['contact', 'business-card'], filter: 'enhanced', isFavorite: true, createdAt: Date.now() - 86400000 * 7, updatedAt: Date.now() - 86400000,
  },
  {
    id: '4', title: 'Grocery Receipt', ocrText: 'Whole Foods Market\nDate: 03/15/2026\nOrganic Apples $4.99\nAlmond Milk $5.49\nTotal $15.70', pages: ['mock://page4.jpg'], folder: 'receipts',
    tags: ['groceries', 'receipt'], filter: 'grayscale', isFavorite: false, createdAt: Date.now() - 86400000 * 2, updatedAt: Date.now() - 86400000 * 2,
  },
  {
    id: '5', title: 'Project Proposal', ocrText: 'Project Alpha\nVision: Transform the user experience\nTimeline: Q2-Q3 2026\nBudget: $500K\nTeam: 8 engineers', pages: ['mock://page5.jpg'], folder: 'documents',
    tags: ['project', 'proposal'], filter: 'bw', isFavorite: false, createdAt: Date.now() - 86400000 * 10, updatedAt: Date.now() - 86400000 * 5,
  },
];

interface ScanStore {
  documents: ScanDocument[];
  searchQuery: string;
  activeFolder: string;
  setSearchQuery: (q: string) => void;
  setActiveFolder: (f: string) => void;
  addDocument: (doc: Omit<ScanDocument, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateDocument: (id: string, updates: Partial<ScanDocument>) => void;
  deleteDocument: (id: string) => void;
  toggleFavorite: (id: string) => void;
  getFilteredDocuments: () => ScanDocument[];
}

export const useScanStore = create<ScanStore>((set, get) => ({
  documents: MOCK_SCANS,
  searchQuery: '',
  activeFolder: 'recents',

  setSearchQuery: (q) => set({ searchQuery: q }),
  setActiveFolder: (f) => set({ activeFolder: f }),
  addDocument: (doc) => set((state) => ({
    documents: [{ ...doc, id: generateId(), createdAt: Date.now(), updatedAt: Date.now() }, ...state.documents],
  })),
  updateDocument: (id, updates) => set((state) => ({
    documents: state.documents.map((d) => d.id === id ? { ...d, ...updates, updatedAt: Date.now() } : d),
  })),
  deleteDocument: (id) => set((state) => ({ documents: state.documents.filter((d) => d.id !== id) })),
  toggleFavorite: (id) => set((state) => ({
    documents: state.documents.map((d) => d.id === id ? { ...d, isFavorite: !d.isFavorite } : d),
  })),

  getFilteredDocuments: () => {
    const { documents, searchQuery, activeFolder } = get();
    let filtered = [...documents];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter((d) => d.title.toLowerCase().includes(q) || d.ocrText.toLowerCase().includes(q) || d.tags.some((t) => t.toLowerCase().includes(q)));
    }
    if (activeFolder !== 'recents') {
      filtered = filtered.filter((d) => d.folder === activeFolder);
    }
    return filtered.sort((a, b) => b.updatedAt - a.updatedAt);
  },
}));
