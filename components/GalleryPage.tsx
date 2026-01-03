
import React, { useEffect, useState } from 'react';
import { getAllGenerations, deleteGeneration, GenerationEntry } from '../services/db';
import ActionButton from './ActionButton';

interface GalleryPageProps {
  onBack: () => void;
}

const GalleryPage: React.FC<GalleryPageProps> = ({ onBack }) => {
  const [generations, setGenerations] = useState<GenerationEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEntry, setSelectedEntry] = useState<GenerationEntry | null>(null);
  const [selectedFullscreenImage, setSelectedFullscreenImage] = useState<string | null>(null);

  useEffect(() => {
    loadGenerations();
  }, []);

  const loadGenerations = async () => {
    setLoading(true);
    const data = await getAllGenerations();
    setGenerations(data);
    setLoading(false);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this generation?')) {
      await deleteGeneration(id);
      loadGenerations();
      if (selectedEntry?.id === id) setSelectedEntry(null);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-white p-6 sm:p-10 rounded-3xl shadow-2xl border-t-8 border-[#E05A32] min-h-[80vh] flex flex-col">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-10 border-b border-[#FDF5F2] pb-6 gap-4">
        <div>
          <h2 className="text-3xl font-black text-[#A06A3A] uppercase tracking-tighter">AI Gallery</h2>
          <p className="text-[#7D5A5A] text-[10px] font-black mt-1 uppercase tracking-widest opacity-60">Your Creative Legacy</p>
        </div>
        <button 
          onClick={onBack}
          className="bg-[#4D2C2C] hover:bg-[#3A1F1F] text-[#E1AF6A] font-black py-3 px-8 rounded-2xl transition-all shadow-[0_4px_0_rgb(58,31,31)] active:shadow-none active:translate-y-1 uppercase tracking-widest text-xs"
        >
          Back to Generator
        </button>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-[#A06A3A] font-black animate-pulse uppercase tracking-widest">Opening Archives...</div>
        </div>
      ) : generations.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
          <div className="text-6xl text-[#E1AF6A]/20">🎞️</div>
          <p className="text-[#7D5A5A] italic font-medium">Your gallery is empty. Go create some magic!</p>
          <button onClick={onBack} className="text-[#E05A32] font-black uppercase text-sm hover:underline">Start Generating &rarr;</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* List/Grid View */}
          <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-3 gap-4 overflow-y-auto max-h-[1000px] pr-2 scrollbar-thin">
            {generations.map((entry) => (
              <div 
                key={entry.id} 
                className={`group relative aspect-square rounded-2xl overflow-hidden cursor-pointer border-4 transition-all ${selectedEntry?.id === entry.id ? 'border-[#E05A32] scale-95 shadow-inner' : 'border-white shadow-lg hover:scale-[1.02]'}`}
                onClick={() => setSelectedEntry(entry)}
              >
                {entry.images && entry.images.length > 0 ? (
                  <img 
                    src={entry.images[0]?.url} 
                    alt="Generation" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#5C3A3A] flex items-center justify-center text-white/20 text-xs">No Image</div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 translate-y-full group-hover:translate-y-0 transition-transform">
                   <p className="text-[9px] text-white font-bold truncate">{entry.prompt}</p>
                   <p className="text-[8px] text-white/60 font-medium">{formatDate(entry.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Detailed View */}
          <div className="bg-[#FDF5F2]/50 rounded-3xl p-6 border-2 border-[#E1AF6A]/20 flex flex-col space-y-6">
            {selectedEntry ? (
              <>
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-black text-[#4D2C2C] uppercase tracking-tighter text-xl leading-none">Generation Details</h3>
                    <button 
                      onClick={() => selectedEntry.id && handleDelete(selectedEntry.id)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                      title="Delete Entry"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                  <p className="text-[10px] text-[#A06A3A] font-black uppercase tracking-widest">{formatDate(selectedEntry.timestamp)}</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                    {selectedEntry.images.map((img, i) => (
                      <img 
                        key={i} 
                        src={img.url} 
                        alt="Variant" 
                        className="rounded-lg shadow-sm border border-white cursor-zoom-in hover:scale-105 transition-transform" 
                        onClick={() => setSelectedFullscreenImage(img.url)}
                      />
                    ))}
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-[#A06A3A] uppercase tracking-widest">Active Prompt</label>
                  <p className="text-xs font-bold text-[#4D2C2C] bg-white p-4 rounded-xl border border-[#E1AF6A]/20 shadow-inner italic">
                    "{selectedEntry.prompt}"
                  </p>
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin max-h-[300px]">
                  {selectedEntry.content.videoUrl && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-[#A06A3A] uppercase tracking-widest">Cinematic Video</label>
                      <div className="rounded-xl overflow-hidden border-2 border-[#E1AF6A]/20 shadow-lg bg-black relative">
                        <video controls className="w-full aspect-video">
                          <source src={selectedEntry.content.videoUrl} type="video/mp4" />
                        </video>
                        <button 
                            onClick={() => setSelectedFullscreenImage(selectedEntry.content.videoUrl)}
                            className="absolute top-2 right-2 bg-white/20 hover:bg-white/40 p-1.5 rounded-full backdrop-blur-md transition-all text-white"
                            title="Fullscreen"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                            </svg>
                        </button>
                      </div>
                    </div>
                  )}
                  {selectedEntry.content.story && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-[#A06A3A] uppercase tracking-widest">Saved Story</label>
                      <p className="text-[11px] leading-relaxed text-[#7D5A5A] bg-white/50 p-3 rounded-lg border border-[#E1AF6A]/10">{selectedEntry.content.story}</p>
                    </div>
                  )}
                  {selectedEntry.content.traits && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-[#A06A3A] uppercase tracking-widest">Character Traits</label>
                      <p className="text-[11px] leading-relaxed text-[#7D5A5A] bg-white/50 p-3 rounded-lg border border-[#E1AF6A]/10 italic">{selectedEntry.content.traits}</p>
                    </div>
                  )}
                  {selectedEntry.content.dialogue && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-[#A06A3A] uppercase tracking-widest">Sample Dialogue</label>
                      <p className="text-[11px] leading-relaxed text-[#4D2C2C] font-bold bg-[#FDF5F2] p-3 rounded-lg border border-black/5">"{selectedEntry.content.dialogue}"</p>
                    </div>
                  )}
                  {selectedEntry.content.poem && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-[#A06A3A] uppercase tracking-widest">Saved Poem</label>
                      <p className="text-[11px] leading-relaxed text-[#7D5A5A] italic bg-white/50 p-3 rounded-lg border border-[#E1AF6A]/10">{selectedEntry.content.poem}</p>
                    </div>
                  )}
                  {selectedEntry.content.social && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-[#A06A3A] uppercase tracking-widest">Social Feed</label>
                      <p className="text-[11px] leading-relaxed text-[#7D5A5A] bg-white/50 p-3 rounded-lg border border-[#E1AF6A]/10">{selectedEntry.content.social}</p>
                    </div>
                  )}
                </div>

                <ActionButton 
                  onClick={() => {
                    // Logic to load this into generator could go here
                    onBack();
                  }}
                  className="text-xs py-3"
                >
                  Return to Lab
                </ActionButton>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-10">
                <div className="text-4xl mb-4">💎</div>
                <p className="text-[#7D5A5A] text-sm font-bold uppercase tracking-widest opacity-40">Select an item<br/>to view details</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen Viewer Modal */}
      {selectedFullscreenImage && (
          <div 
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-10"
            onClick={() => setSelectedFullscreenImage(null)}
          >
              <button className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors z-[110]">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
              </button>
              <div className="max-w-7xl max-h-full flex items-center justify-center relative z-[105]" onClick={e => e.stopPropagation()}>
                  {(selectedFullscreenImage.includes('.mp4') || (selectedFullscreenImage.startsWith('http') && selectedFullscreenImage.includes('/files/'))) ? (
                    <video controls autoPlay className="max-w-full max-h-[90vh] rounded-2xl shadow-2xl border-2 border-white/10">
                        <source src={selectedFullscreenImage} type="video/mp4" />
                    </video>
                  ) : (
                    <img 
                        src={selectedFullscreenImage} 
                        alt="Fullscreen Preview" 
                        className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl border-4 border-white/10"
                    />
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

export default GalleryPage;
