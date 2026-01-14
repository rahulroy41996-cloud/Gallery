
export interface GalleryImage {
  id: string;
  url: string;
  title: string;
  description?: string;
  category: 'AI' | 'Nature' | 'Urban' | 'Portrait';
  createdAt: number;
  rotation?: number; // 0, 90, 180, 270
  deletedAt?: number; // Timestamp when moved to recycle bin
}

export interface GenerationState {
  isGenerating: boolean;
  prompt: string;
  error?: string;
}

export type ViewMode = 'grid' | 'masonry';
export type NavigationTab = 'Recent' | 'Album';
