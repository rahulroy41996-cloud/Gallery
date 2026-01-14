
import React from 'react';

interface FolderGridProps {
  categories: { name: string; count: number }[];
  onSelectFolder: (name: string) => void;
}

const FolderGrid: React.FC<FolderGridProps> = ({ categories, onSelectFolder }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
      {categories.map((cat) => (
        <button
          key={cat.name}
          onClick={() => onSelectFolder(cat.name)}
          className="flex flex-col items-center gap-3 p-4 rounded-2xl transition-all hover:bg-slate-800/50 group"
        >
          <div className="relative">
            {/* Folder Icon Shadow/Depth */}
            <div className="absolute inset-0 bg-indigo-500/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <svg 
              className="w-16 h-16 md:w-20 md:h-20 text-indigo-500 group-hover:text-indigo-400 transition-colors drop-shadow-lg" 
              fill="currentColor" 
              viewBox="0 0 20 20"
            >
              <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
            </svg>
            
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-[10px] font-bold text-indigo-900 bg-white/20 px-1 rounded backdrop-blur-sm mt-2 opacity-60">
                    {cat.count}
                </span>
            </div>
          </div>
          
          <div className="text-center">
            <h3 className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors">
              {cat.name}
            </h3>
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-tighter">
              {cat.count} item{cat.count !== 1 ? 's' : ''}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
};

export default FolderGrid;
