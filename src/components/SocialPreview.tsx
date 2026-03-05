
import React, { useState } from 'react';
import { CopyOption, GeneratedImage } from '../types';
import { Instagram, Linkedin, X, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Share2, Copy, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { useToast } from './Toast';

interface Props {
  image: GeneratedImage | null;
  images?: GeneratedImage[]; // New: support for array
  copies: CopyOption[];
  onClose: () => void;
}

const SocialPreview: React.FC<Props> = ({ image, images, copies, onClose }) => {
  const [activePlatform, setActivePlatform] = useState<'Instagram' | 'LinkedIn' | 'Story'>('Instagram');
  const [currentSlide, setCurrentSlide] = useState(0);
  const { showToast } = useToast();
  
  const currentCopy = copies.find(c => c.platform === activePlatform) || copies[0];
  
  // Use images array if provided, otherwise single image
  const displayImages = images && images.length > 0 ? images : (image ? [image] : []);
  const activeDisplayImage = displayImages[currentSlide] || displayImages[0];

  const handleNext = () => {
      if (currentSlide < displayImages.length - 1) setCurrentSlide(prev => prev + 1);
  };

  const handlePrev = () => {
      if (currentSlide > 0) setCurrentSlide(prev => prev - 1);
  };

  const CopyButton = ({ text }: { text: string }) => (
    <button 
        onClick={() => {
            navigator.clipboard.writeText(text);
            showToast("Copied to clipboard!", "success");
        }}
        className="ml-2 p-1 text-gray-400 hover:text-white transition-colors"
        title="Copy Text"
    >
        <Copy size={12} />
    </button>
  );

  // Helper to ensure hashtags is always an array
  const getSafeHashtags = (data: any): string[] => {
      if (!data) return [];
      if (Array.isArray(data)) return data;
      if (typeof data === 'string') return data.split(' ').map(t => t.trim()).filter(t => t.length > 0);
      return [];
  };

  const safeHashtags = getSafeHashtags(currentCopy?.hashtags);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-[#0c0c0e] w-full max-w-5xl h-[90vh] rounded-3xl border border-white/10 flex overflow-hidden shadow-2xl relative">
        <button 
            onClick={onClose}
            className="absolute top-4 right-4 z-50 p-2 bg-black/50 text-white rounded-full hover:bg-red-500 transition-colors"
        >
            <X size={20} />
        </button>

        {/* LEFT: PREVIEW MOCKUP */}
        <div className="w-1/2 bg-[#121214] flex items-center justify-center p-8 border-r border-white/5 hidden md:flex">
            <div className="w-[340px] bg-white rounded-[40px] overflow-hidden shadow-2xl border-8 border-gray-900 relative">
                 {/* Phone Notch */}
                 <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-gray-900 rounded-b-2xl z-20"></div>

                 {/* APP UI */}
                 <div className="h-full bg-white text-black overflow-y-auto pb-10 custom-scrollbar relative">
                     
                     {/* INSTAGRAM HEADER */}
                     {activePlatform === 'Instagram' && (
                         <div className="p-3 flex justify-between items-center border-b border-gray-100 mt-6 sticky top-0 bg-white z-10">
                             <div className="flex items-center gap-2">
                                 <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-purple-600 p-[2px]">
                                     <div className="w-full h-full bg-white rounded-full border-2 border-white overflow-hidden">
                                          {/* Mock Profile Pic */}
                                          <div className="w-full h-full bg-gray-200"></div>
                                     </div>
                                 </div>
                                 <span className="text-xs font-bold">lumina_brand</span>
                             </div>
                             <MoreHorizontal size={16} />
                         </div>
                     )}

                     {/* IMAGE / CAROUSEL (SQUARE 1:1) */}
                     <div className="relative group w-full bg-gray-100">
                         <div className="aspect-square relative overflow-hidden">
                             {activeDisplayImage ? (
                                 <img src={activeDisplayImage.url} className="w-full h-full object-cover" />
                             ) : (
                                 <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No Image</div>
                             )}
                             
                             {/* CAROUSEL NAVIGATION */}
                             {displayImages.length > 1 && (
                                 <>
                                     {currentSlide > 0 && (
                                         <button onClick={handlePrev} className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/80 text-black rounded-full p-1.5 shadow-md hover:bg-white transition-colors">
                                             <ChevronLeft size={16} />
                                         </button>
                                     )}
                                     {currentSlide < displayImages.length - 1 && (
                                         <button onClick={handleNext} className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/80 text-black rounded-full p-1.5 shadow-md hover:bg-white transition-colors">
                                             <ChevronRight size={16} />
                                         </button>
                                     )}
                                     <div className="absolute top-3 right-3 bg-black/60 text-white text-[10px] px-2 py-1 rounded-full font-bold">
                                         {currentSlide + 1}/{displayImages.length}
                                     </div>
                                 </>
                             )}
                         </div>

                         {/* Shop Now Overlay Simulation */}
                         {activePlatform === 'Instagram' && (
                             <div className="absolute bottom-4 left-0 w-full px-4 pointer-events-none">
                                 <div className="bg-black/70 backdrop-blur-md text-white px-3 py-2 rounded-lg flex items-center justify-between text-xs animate-fade-in-up">
                                     <div className="flex items-center gap-2">
                                         <ShoppingBag size={12}/> <span className="font-bold">View Shop</span>
                                     </div>
                                     <ChevronRight size={12}/>
                                 </div>
                             </div>
                         )}
                     </div>

                     {/* INSTAGRAM ACTIONS */}
                     {activePlatform === 'Instagram' && (
                        <div className="p-3">
                            <div className="flex justify-between mb-3">
                                <div className="flex gap-4">
                                    <Heart size={24} className="hover:text-red-500 cursor-pointer transition-colors"/>
                                    <MessageCircle size={24} className="hover:text-gray-600 cursor-pointer transition-colors"/>
                                    <Send size={24} className="hover:text-gray-600 cursor-pointer transition-colors"/>
                                </div>
                                <Bookmark size={24} className="hover:text-gray-600 cursor-pointer transition-colors"/>
                            </div>
                            
                            {/* Dots Indicator */}
                            {displayImages.length > 1 && (
                                <div className="flex justify-center gap-1 mb-2">
                                    {displayImages.map((_, idx) => (
                                        <div key={idx} className={`w-1.5 h-1.5 rounded-full ${idx === currentSlide ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                                    ))}
                                </div>
                            )}

                            <p className="text-sm font-bold mb-1">1,248 likes</p>
                            <div className="text-sm">
                                <span className="font-bold mr-2">lumina_brand</span>
                                {currentCopy?.headline}
                                <br/>
                                <br/>
                                <span className="text-gray-800">{currentCopy?.body.substring(0, 150)}...</span>
                            </div>
                            <p className="text-[10px] text-gray-400 mt-2 uppercase">2 hours ago</p>
                        </div>
                     )}

                     {/* LINKEDIN UI */}
                     {activePlatform === 'LinkedIn' && (
                         <div className="p-4">
                             <h3 className="font-bold text-lg mb-2">{currentCopy?.headline}</h3>
                             <p className="text-sm text-gray-700 whitespace-pre-wrap">{currentCopy?.body}</p>
                             <div className="mt-4 pt-4 border-t flex justify-between text-gray-500">
                                 <span className="flex items-center gap-1 text-xs"><Heart size={14}/> Like</span>
                                 <span className="flex items-center gap-1 text-xs"><MessageCircle size={14}/> Comment</span>
                                 <span className="flex items-center gap-1 text-xs"><Share2 size={14}/> Share</span>
                             </div>
                         </div>
                     )}
                 </div>
            </div>
        </div>

        {/* RIGHT: EDITOR */}
        <div className="w-full md:w-1/2 p-8 flex flex-col bg-[#0c0c0e]">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <Share2 className="text-primary" /> Campaign Manager
            </h2>

            {/* Platform Tabs */}
            <div className="flex gap-2 mb-6 p-1 bg-white/5 rounded-xl self-start">
                {['Instagram', 'LinkedIn', 'Story'].map(p => (
                    <button
                        key={p}
                        onClick={() => setActivePlatform(p as any)}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activePlatform === p ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        {p === 'Instagram' && <Instagram size={14}/>}
                        {p === 'LinkedIn' && <Linkedin size={14}/>}
                        {p === 'Story' && <div className="w-3.5 h-3.5 border-2 border-current rounded-full"/>}
                        {p}
                    </button>
                ))}
            </div>

            {/* Text Editor */}
            <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar pr-2">
                <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                    <label className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center">
                        Headline / Hook <CopyButton text={currentCopy?.headline || ''}/>
                    </label>
                    <p className="text-white text-lg font-medium">{currentCopy?.headline}</p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                    <label className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center">
                        Caption Body <CopyButton text={currentCopy?.body || ''}/>
                    </label>
                    <textarea 
                        className="w-full h-32 bg-transparent text-gray-300 text-sm outline-none resize-none"
                        defaultValue={currentCopy?.body}
                    />
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                    <label className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center">
                        Hashtags <CopyButton text={safeHashtags.join(' ')}/>
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {safeHashtags.map(tag => (
                            <span key={tag} className="text-blue-400 text-sm hover:text-blue-300 cursor-pointer">{tag}</span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="mt-6 pt-6 border-t border-white/10 flex justify-end gap-4">
                <button 
                    onClick={onClose}
                    className="px-6 py-3 rounded-xl border border-white/10 text-white font-bold hover:bg-white/10"
                >
                    Close
                </button>
                <button className="px-6 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-500 shadow-lg shadow-blue-600/20 flex items-center gap-2">
                    <Send size={16} /> Schedule Post
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SocialPreview;
