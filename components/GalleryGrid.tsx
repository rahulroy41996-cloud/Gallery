
import React from 'react';
import { GalleryImage, ViewMode } from '../types';

interface GalleryGridProps {
  images: GalleryImage[];
  onSelectImage: (img: GalleryImage) => void;
  viewMode: ViewMode;
}

const GalleryGrid: React.FC<GalleryGridProps> = ({ images, onSelectImage, viewMode }) => {
  return (
    <div className={
      viewMode === 'grid' 
      ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6"
      : "columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 md:gap-6 space-y-4 md:space-y-6"
    }>
      {images.map((img) => (
        <div 
          key={img.id}
          className={`group bg-slate-800/30 rounded-2xl border border-slate-800/50 overflow-hidden cursor-pointer shadow-lg transition-all hover:scale-[1.02] hover:bg-slate-800/60 hover:border-slate-700 hover:shadow-indigo-500/5 ${viewMode === 'masonry' ? 'break-inside-avoid' : ''}`}
          onClick={() => onSelectImage(img)}
        >
          {/* Image Container */}
          <div className="relative aspect-square overflow-hidden bg-slate-900/50 flex items-center justify-center">
            <img 
              src={img.url} 
              alt={img.title}
              style={{ transform: `rotate(${img.rotation || 0}deg)` }}
              className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
              loading="lazy"
            />
            
            {img.category === 'AI' && (
              <div className="absolute top-2 right-2 bg-indigo-600/90 backdrop-blur-sm p-1.5 rounded-lg shadow-lg z-10">
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            )}

            {img.deletedAt && (
              <div className="absolute inset-0 bg-rose-950/40 flex items-center justify-center backdrop-blur-[2px]">
                <div className="bg-rose-600 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest shadow-lg">
                  In Trash
                </div>
              </div>
            )}
          </div>

          {/* Metadata - Structured on Two Lines */}
          <div className="p-3 md:p-4">
            <h3 className="text-sm md:text-base font-semibold text-slate-100 truncate mb-1">
              {img.title}
            </h3>
            
            <div className="flex items-center justify-between">
              <span className="text-[10px] md:text-xs font-medium text-indigo-400/90 uppercase tracking-wider">
                {img.category}
              </span>
              <span className="text-[10px] md:text-xs text-slate-500 font-medium">
                {new Date(img.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default GalleryGrid;
