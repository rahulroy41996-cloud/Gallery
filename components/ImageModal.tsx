
import React, { useState } from 'react';
import { GalleryImage } from '../types';
import { analyzeImage } from '../services/geminiService';

interface ImageModalProps {
  image: GalleryImage;
  onClose: () => void;
  onDelete: (id: string) => void;
  onRestore?: (id: string) => void;
  onPermanentDelete?: (id: string) => void;
  onRotate: (id: string) => void;
}

const ImageModal: React.FC<ImageModalProps> = ({ 
  image, 
  onClose, 
  onDelete, 
  onRestore, 
  onPermanentDelete,
  onRotate 
}) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeImage(image.url);
      setAnalysis(result);
    } catch (err) {
      setAnalysis("Could not analyze this image.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const isDeleted = !!image.deletedAt;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="relative w-full h-full md:w-[95%] md:h-[90%] flex flex-col md:flex-row bg-slate-900 md:rounded-3xl overflow-hidden shadow-2xl">
        {/* Main Image Container */}
        <div className="flex-1 bg-black flex items-center justify-center relative overflow-hidden">
          <img 
            src={image.url} 
            alt={image.title} 
            style={{ transform: `rotate(${image.rotation || 0}deg)` }}
            className="max-w-[85%] max-h-[85%] object-contain transition-transform duration-300 shadow-2xl"
          />
          
          <div className="absolute top-4 left-4 flex gap-2">
            <button 
              onClick={onClose}
              className="p-3 bg-slate-900/50 hover:bg-slate-900 rounded-full text-white backdrop-blur-md transition-all shadow-lg border border-white/10"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <button 
              onClick={() => onRotate(image.id)}
              className="p-3 bg-slate-900/50 hover:bg-slate-900 rounded-full text-white backdrop-blur-md transition-all shadow-lg border border-white/10"
              title="Rotate 90°"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="w-full md:w-80 lg:w-96 bg-slate-900 border-l border-slate-800 p-6 overflow-y-auto">
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 ${
                isDeleted ? 'bg-rose-500/20 text-rose-400' : 'bg-indigo-500/10 text-indigo-400'
              }`}>
                {isDeleted ? 'In Recycle Bin' : image.category}
              </span>
              <h2 className="text-2xl font-bold leading-tight">{image.title}</h2>
              <p className="text-slate-500 text-sm mt-1">
                Added on {new Date(image.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">Context</h4>
              <p className="text-slate-300 leading-relaxed text-sm">
                {image.description || "This piece was curated for the Lumina collection. It represents the intersection of technology and digital aesthetics."}
              </p>
            </div>

            {!isDeleted && (
              <div className="p-5 bg-slate-800/50 rounded-2xl border border-slate-800">
                <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  Smart Insights
                </h4>
                
                {analysis ? (
                  <div className="text-sm text-slate-300 animate-in slide-in-from-bottom-2 duration-500">
                    {analysis}
                  </div>
                ) : (
                  <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    {isAnalyzing ? (
                      <>
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Thinking...
                      </>
                    ) : (
                      "Analyze with Gemini"
                    )}
                  </button>
                )}
              </div>
            )}

            <div className="pt-6 border-t border-slate-800 flex flex-col gap-3">
              {isDeleted ? (
                <>
                  <button 
                    onClick={() => onRestore?.(image.id)}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                    </svg>
                    Restore Image
                  </button>
                  <button 
                    onClick={() => onPermanentDelete?.(image.id)}
                    className="w-full py-3 bg-transparent hover:bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded-xl text-sm font-bold transition-all"
                  >
                    Delete Permanently
                  </button>
                </>
              ) : (
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = image.url;
                      link.download = `${image.title}.png`;
                      link.click();
                    }}
                    className="flex-1 py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download
                  </button>
                  <button 
                    onClick={() => onDelete(image.id)}
                    className="p-3 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl transition-all"
                    title="Move to Recycle Bin"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageModal;
