
import React, { useState, useCallback, useMemo } from 'react';
import { GalleryImage, ViewMode, NavigationTab } from './types';
import Header from './components/Header';
import GalleryGrid from './components/GalleryGrid';
import ImageModal from './components/ImageModal';
import GeneratorModal from './components/GeneratorModal';
import FolderGrid from './components/FolderGrid';

const INITIAL_IMAGES: GalleryImage[] = [
  { id: '1', url: 'https://picsum.photos/seed/lumina1/800/800', title: 'Mountain Silence', category: 'Nature', createdAt: Date.now() - 10000, rotation: 0 },
  { id: '2', url: 'https://picsum.photos/seed/lumina2/800/800', title: 'Neon Nights', category: 'Urban', createdAt: Date.now() - 20000, rotation: 0 },
  { id: '3', url: 'https://picsum.photos/seed/lumina3/800/800', title: 'Deep Ocean', category: 'Nature', createdAt: Date.now() - 30000, rotation: 0 },
  { id: '4', url: 'https://picsum.photos/seed/lumina4/800/800', title: 'Digital Portrait', category: 'Portrait', createdAt: Date.now() - 40000, rotation: 0 },
  { id: '5', url: 'https://picsum.photos/seed/lumina5/800/800', title: 'Cosmic Drift', category: 'AI', createdAt: Date.now() - 50000, rotation: 0 },
  { id: '6', url: 'https://picsum.photos/seed/lumina6/800/800', title: 'Steel Echo', category: 'Urban', createdAt: Date.now() - 60000, rotation: 0 },
];

const App: React.FC = () => {
  const [images, setImages] = useState<GalleryImage[]>(INITIAL_IMAGES);
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<NavigationTab>('Recent');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [isTrashView, setIsTrashView] = useState(false);

  const handleAddImage = useCallback((newImage: GalleryImage) => {
    setImages(prev => [newImage, ...prev]);
    setActiveTab('Recent');
    setIsTrashView(false);
  }, []);

  const handleTabChange = useCallback((tab: NavigationTab) => {
    setActiveTab(tab);
    setSelectedFolder(null);
    setIsTrashView(false);
  }, []);

  const handleRotate = useCallback((id: string) => {
    setImages(prev => prev.map(img => 
      img.id === id ? { ...img, rotation: ((img.rotation || 0) + 90) % 360 } : img
    ));
    // Update selected image reference if it's the one being rotated
    setSelectedImage(prev => prev?.id === id ? { ...prev, rotation: ((prev.rotation || 0) + 90) % 360 } : prev);
  }, []);

  const handleMoveToTrash = useCallback((id: string) => {
    setImages(prev => prev.map(img => 
      img.id === id ? { ...img, deletedAt: Date.now() } : img
    ));
    setSelectedImage(null);
  }, []);

  const handleRestore = useCallback((id: string) => {
    setImages(prev => prev.map(img => 
      img.id === id ? { ...img, deletedAt: undefined } : img
    ));
    setSelectedImage(null);
  }, []);

  const handlePermanentDelete = useCallback((id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
    setSelectedImage(null);
  }, []);

  const filteredImages = useMemo(() => {
    let result = images;

    // Filter by Trash View status
    if (isTrashView) {
      result = result.filter(img => !!img.deletedAt);
    } else {
      result = result.filter(img => !img.deletedAt);
      
      // Apply Tab specific filtering
      if (activeTab === 'Album' && selectedFolder) {
        result = result.filter(img => img.category === selectedFolder);
      }
    }

    // Apply Search
    if (searchQuery) {
      result = result.filter(img => 
        img.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        img.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return result.sort((a, b) => b.createdAt - a.createdAt);
  }, [images, activeTab, selectedFolder, searchQuery, isTrashView]);

  const categories = useMemo(() => {
    // Only count non-deleted images for folders
    const activeImages = images.filter(img => !img.deletedAt);
    const counts = activeImages.reduce((acc, img) => {
      acc[img.category] = (acc[img.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [images]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header 
        onOpenGenerator={() => setIsGeneratorOpen(true)} 
        onSearch={setSearchQuery}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        viewMode={viewMode}
        onToggleView={() => setViewMode(v => v === 'grid' ? 'masonry' : 'grid')}
        isTrashOpen={isTrashView}
        onToggleTrash={() => setIsTrashView(!isTrashView)}
        trashCount={images.filter(img => !!img.deletedAt).length}
      />

      <main className="flex-1 container mx-auto px-4 py-8">
        {isTrashView ? (
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold text-rose-400">Recycle Bin</h2>
              <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-500 text-xs font-bold uppercase">
                {filteredImages.length} items
              </span>
            </div>
            {filteredImages.length > 0 ? (
              <GalleryGrid 
                images={filteredImages} 
                viewMode={viewMode}
                onSelectImage={setSelectedImage} 
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-slate-500 border-2 border-dashed border-slate-800 rounded-3xl">
                <p>Your recycle bin is empty</p>
              </div>
            )}
          </div>
        ) : (
          activeTab === 'Album' && !selectedFolder ? (
            <FolderGrid 
              categories={categories} 
              onSelectFolder={setSelectedFolder} 
            />
          ) : (
            <>
              {activeTab === 'Album' && selectedFolder && (
                <div className="mb-6 flex items-center gap-4">
                  <button 
                    onClick={() => setSelectedFolder(null)}
                    className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
                  >
                    <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to Albums
                  </button>
                  <div className="h-4 w-px bg-slate-800" />
                  <h2 className="text-xl font-bold text-white">{selectedFolder}</h2>
                </div>
              )}
              
              {filteredImages.length > 0 ? (
                <GalleryGrid 
                  images={filteredImages} 
                  viewMode={viewMode}
                  onSelectImage={setSelectedImage} 
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                  <svg className="w-16 h-16 mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-xl font-medium">No items found</p>
                  <p className="text-sm">Try adjusting your search</p>
                </div>
              )}
            </>
          )
        )}
      </main>

      {selectedImage && (
        <ImageModal 
          image={selectedImage} 
          onClose={() => setSelectedImage(null)} 
          onDelete={handleMoveToTrash}
          onPermanentDelete={handlePermanentDelete}
          onRestore={handleRestore}
          onRotate={handleRotate}
        />
      )}

      {isGeneratorOpen && (
        <GeneratorModal 
          onClose={() => setIsGeneratorOpen(false)} 
          onImageGenerated={handleAddImage}
        />
      )}

      <footer className="py-6 border-t border-slate-800 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} Lumina AI Gallery • Organized & Powered by Gemini</p>
      </footer>
    </div>
  );
};

export default App;
