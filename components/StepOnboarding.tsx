import React, { useState, useEffect } from 'react';
import { Type, Image as ImageIcon, CheckCircle2, X, Sparkles, Package, Microscope, Plus, Trash2, ScanLine, Globe, Search, ChevronDown, Link, FileText, ExternalLink } from 'lucide-react';
import { BrandProfile } from '../types';
import { analyzeProductImage } from '../services/geminiService';

interface Props {
  onComplete: (brand: BrandProfile, productName: string, productImages: string[], analysis: any, websiteUrl?: string, description?: string) => void;
  isLoading: boolean;
  initialData?: {
      brandName: string;
      productName: string;
      productImages: string[];
  };
}

const CATEGORIES = [
    "Skincare & Beauty", "Food & Beverage", "Fashion & Apparel", "Tech & Gadgets", 
    "Home & Decor", "Jewelry & Accessories", "Health & Wellness", "Packaging/Boxes", 
    "IT & Software (SaaS)", "Professional Services", "Industrial & Hardware", "Automotive", "Other"
];

const StepOnboarding: React.FC<Props> = ({ onComplete, isLoading, initialData }) => {
  const [brandName, setBrandName] = useState('Shabari Naturals');
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('Skincare & Beauty');
  
  // Support array of images
  const [productImages, setProductImages] = useState<string[]>([]);
  
  // New input fields
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [manualDescription, setManualDescription] = useState('');
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState<string>("");
  const [groundingSources, setGroundingSources] = useState<any[]>([]);

  // Restore session data if available
  useEffect(() => {
      if (initialData) {
          if (initialData.brandName) setBrandName(initialData.brandName);
          if (initialData.productName) setProductName(initialData.productName);
          if (initialData.productImages && initialData.productImages.length > 0) {
              setProductImages(initialData.productImages);
          }
      }
  }, [initialData]);

  const handleProductChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      // If first image, trigger analysis
      const isFirstUpload = productImages.length === 0;
      
      if (isFirstUpload) {
          setIsAnalyzing(true);
          setAnalysisStep("Uploading & Processing...");
      }

      const newImages: string[] = [];
      const readers: Promise<void>[] = [];

      // Convert FileList to Array to avoid type issues
      Array.from(files).forEach((file: File) => {
          const reader = new FileReader();
          const p = new Promise<void>(resolve => {
              reader.onloadend = () => {
                  if (typeof reader.result === 'string') {
                      newImages.push(reader.result);
                  }
                  resolve();
              };
          });
          reader.readAsDataURL(file); // file is a Blob, this is valid
          readers.push(p);
      });

      await Promise.all(readers);
      
      const updatedImages = [...productImages, ...newImages];
      setProductImages(updatedImages);

      // Analyze ALL uploaded images if it was the first batch (or maybe allow re-analysis later, but typically done on first bulk)
      if (isFirstUpload && newImages.length > 0) {
        setAnalysisStep("Reading Packaging & Checking URL...");
        setTimeout(() => setAnalysisStep("Understanding Product Structure..."), 1500);
        setTimeout(() => setAnalysisStep("Verifying Brand Vibe..."), 3000);
        
        try {
            // PASS THE FULL UPDATED ARRAY AND CONTEXT
            const analysisResult = await analyzeProductImage(updatedImages, websiteUrl, manualDescription);
            
            if (analysisResult.analysis.brandResearch.detectedName && analysisResult.analysis.brandResearch.detectedName !== 'Unknown Brand') {
                setBrandName(analysisResult.analysis.brandResearch.detectedName);
            }
            if (analysisResult.name && analysisResult.name !== 'Detected Product') {
                setProductName(analysisResult.name);
            }
            
            // Capture citations
            if (analysisResult.analysis.brandResearch.groundingSources) {
                setGroundingSources(analysisResult.analysis.brandResearch.groundingSources);
            }
            
            // Auto-detect category if possible
            const detectedCat = analysisResult.analysis.identity.category;
            if (CATEGORIES.some(c => c.toLowerCase().includes(detectedCat.toLowerCase()))) {
                const match = CATEGORIES.find(c => c.toLowerCase().includes(detectedCat.toLowerCase()));
                if (match) setCategory(match);
            }

            (window as any).tempAnalysis = analysisResult;
        } catch (e) {
            console.error("Analysis failed silently, allowing manual entry.");
        }
        
        setIsAnalyzing(false);
        setAnalysisStep("");
      }
    }
  };

  const removeImage = (index: number) => {
      setProductImages(prev => prev.filter((_, i) => i !== index));
      if (productImages.length === 1) {
          setProductName('');
          setGroundingSources([]);
      }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName || productImages.length === 0) return;

    const brand: BrandProfile = {
        name: brandName,
        website: websiteUrl,
        description: `Category: ${category}. ${manualDescription}`, 
        logoData: '',
        guidelinesData: '',
        guidelinesName: ''
    };
    
    // Use stored temp analysis or create a robust fallback based on user input
    const baseAnalysis = (window as any).tempAnalysis || { visualDetails: "Standard", analysis: undefined };
    
    // Inject user manual inputs into the analysis to correct the AI
    if (!baseAnalysis.analysis) {
        baseAnalysis.analysis = { 
            identity: { category: category }, 
            brandResearch: { detectedName: brandName } 
        };
    } else {
        baseAnalysis.analysis.identity.category = category;
        baseAnalysis.analysis.brandResearch.detectedName = brandName;
    }
    
    // Pass the full array of images and context
    onComplete(brand, productName, productImages, baseAnalysis, websiteUrl, manualDescription);
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-[100] bg-[#09090b] flex flex-col items-center justify-center overflow-hidden">
        <div className="relative flex items-center justify-center">
            <div className="absolute w-[500px] h-[500px] rounded-full border border-primary/20 animate-spin-slow"></div>
            <div className="absolute w-[400px] h-[400px] rounded-full border border-pink-500/10 animate-spin-slow" style={{ animationDirection: 'reverse' }}></div>
            
            <div className="relative w-64 h-64 rounded-3xl overflow-hidden border-2 border-primary/50 shadow-[0_0_80px_rgba(99,102,241,0.4)] animate-pulse">
                {productImages[0] && <img src={productImages[0]} className="w-full h-full object-cover opacity-80" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col items-center justify-end pb-6">
                     <Search size={32} className="text-white animate-bounce mb-2"/>
                    <span className="text-xs font-mono text-green-400 font-bold tracking-widest">RESEARCHING BRAND...</span>
                </div>
            </div>
        </div>
        <div className="absolute bottom-20 text-center">
             <h2 className="text-3xl font-bold text-white mb-2">Analyzing Brand Identity...</h2>
             <p className="text-gray-400">Our AI is reading your packaging and searching online to match your vibe.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pt-8 animate-fade-in pb-12">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-500 mb-4">
          Lumina Universal AI
        </h2>
        <p className="text-secondary text-lg max-w-2xl mx-auto">
          Upload a product photo or link your website. We'll analyze your brand to create perfect images for <span className="text-white font-bold">ANY</span> industry.
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="bg-surface rounded-3xl p-8 border border-surfaceHighlight shadow-2xl relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10"></div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            
            {/* LEFT: UPLOAD SECTION */}
            <div className="md:col-span-5 flex flex-col">
                <label className="flex items-center gap-2 text-sm font-bold text-gray-300 uppercase mb-4">
                    <CheckCircle2 size={16} className={productImages.length > 0 ? "text-green-500" : "text-gray-600"}/> 
                    1. Product Reference
                </label>
                
                {productImages.length === 0 ? (
                  <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-surfaceHighlight rounded-2xl cursor-pointer hover:bg-surfaceHighlight/20 hover:border-green-500/50 transition-all min-h-[350px] group bg-[#0c0c0e]">
                    <div className="w-20 h-20 bg-surfaceHighlight rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
                        <ImageIcon className="w-10 h-10 text-gray-400 group-hover:text-green-400" />
                    </div>
                    <p className="text-white font-bold text-lg">Click to Upload Photos</p>
                    <p className="text-xs text-gray-500 mt-2 text-center px-8">
                        Product, Logo, or Screenshot.<br/>
                        We use OCR to find your brand.
                    </p>
                    <input type="file" className="hidden" accept="image/*" multiple onChange={handleProductChange} />
                  </label>
                ) : (
                  <div className="flex flex-col gap-4 h-full">
                      {/* Main Preview */}
                      <div className="relative flex-1 bg-black/50 rounded-2xl border border-green-500/30 overflow-hidden min-h-[250px] group">
                        <img src={productImages[0]} className="w-full h-full object-contain p-4 transition-transform duration-500 group-hover:scale-105" />
                        
                        {isAnalyzing ? (
                            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm px-6 text-center z-20">
                                <Globe size={40} className="text-green-400 animate-pulse mb-4" />
                                <span className="text-white font-bold text-lg mb-2">Researching Brand</span>
                                <span className="text-green-400 font-mono text-xs">{analysisStep}</span>
                            </div>
                        ) : (
                            <div className="absolute top-3 left-3 bg-green-500/90 text-black text-[10px] font-bold px-2 py-1 rounded shadow-lg backdrop-blur-md">
                                PRIMARY REFERENCE
                            </div>
                        )}
                      </div>

                      {/* Film Strip Gallery */}
                      <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
                          {productImages.map((img, idx) => (
                              <div key={idx} className="relative w-20 h-20 shrink-0 rounded-xl overflow-hidden border border-white/10 group shadow-lg">
                                  <img src={img} className="w-full h-full object-cover" />
                                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors"></div>
                                  <button 
                                      type="button" 
                                      onClick={() => removeImage(idx)}
                                      className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 text-red-400"
                                  >
                                      <Trash2 size={16}/>
                                  </button>
                                  <div className="absolute bottom-1 right-1 text-[9px] font-bold text-white bg-black/60 px-1 rounded">
                                      {idx === 0 ? 'MAIN' : `REF ${idx + 1}`}
                                  </div>
                              </div>
                          ))}
                          <label className="w-20 h-20 shrink-0 rounded-xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:border-green-500/50 hover:bg-white/5 transition-colors bg-[#0c0c0e]">
                              <Plus size={20} className="text-gray-400 mb-1"/>
                              <span className="text-[9px] text-gray-500 font-bold uppercase">Add View</span>
                              <input type="file" className="hidden" accept="image/*" multiple onChange={handleProductChange} />
                          </label>
                      </div>
                  </div>
                )}
            </div>

            {/* RIGHT: DETAILS SECTION */}
            <div className="md:col-span-7 flex flex-col space-y-5">
                 
                 {/* 1. Category Selection */}
                 <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Category</label>
                        <div className="relative">
                            <select 
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full bg-background border border-surfaceHighlight rounded-xl px-4 py-3 text-white appearance-none outline-none focus:border-primary cursor-pointer text-sm"
                            >
                                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none" size={16}/>
                        </div>
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Brand Name</label>
                        <input 
                            type="text" 
                            value={brandName} 
                            onChange={(e) => setBrandName(e.target.value)}
                            className="w-full bg-background border border-surfaceHighlight rounded-xl px-4 py-3 text-white outline-none focus:border-primary text-sm font-medium"
                            placeholder="Detected Name"
                        />
                     </div>
                 </div>

                 {/* 2. Product Name */}
                 <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Product Name</label>
                    <div className={`relative flex items-center bg-background border rounded-xl px-4 py-3 transition-all ${isAnalyzing ? 'border-primary shadow-[0_0_15px_rgba(99,102,241,0.15)]' : 'border-surfaceHighlight'}`}>
                        <Package className={`mr-3 transition-colors ${isAnalyzing ? 'text-primary animate-pulse' : 'text-gray-500'}`} size={20} />
                        <input 
                            type="text" 
                            value={isAnalyzing ? "Reading text & analyzing..." : productName} 
                            onChange={(e) => setProductName(e.target.value)}
                            className="bg-transparent w-full text-white text-base font-medium outline-none placeholder-gray-700"
                            placeholder="e.g. Luxury Gift Box, Night Cream"
                            disabled={isAnalyzing}
                        />
                    </div>
                 </div>

                 {/* 3. Enhanced Details (URL & Description) */}
                 <div className="p-4 bg-white/5 border border-white/5 rounded-2xl space-y-4">
                     <h4 className="text-xs font-bold text-gray-400 uppercase flex items-center gap-2">
                         <Sparkles size={12} className="text-yellow-400"/> Boost Analysis (Optional)
                     </h4>
                     
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div>
                             <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Website URL</label>
                             <div className="relative">
                                 <Link className="absolute left-3 top-3 text-gray-600" size={14} />
                                 <input 
                                     type="text" 
                                     value={websiteUrl}
                                     onChange={(e) => setWebsiteUrl(e.target.value)}
                                     placeholder="https://myshop.com/product"
                                     className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white outline-none focus:border-primary"
                                 />
                             </div>
                         </div>
                         <div>
                             <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Manual Description</label>
                             <div className="relative">
                                 <FileText className="absolute left-3 top-3 text-gray-600" size={14} />
                                 <input 
                                     type="text" 
                                     value={manualDescription}
                                     onChange={(e) => setManualDescription(e.target.value)}
                                     placeholder="e.g. Matte finish, organic ingredients..."
                                     className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white outline-none focus:border-primary"
                                 />
                             </div>
                         </div>
                     </div>
                 </div>
                 
                 {/* GROUNDING SOURCES (CITATIONS) */}
                 {groundingSources.length > 0 && (
                     <div className="p-3 bg-blue-900/10 border border-blue-500/20 rounded-xl">
                         <label className="text-[10px] font-bold text-blue-400 uppercase mb-2 block">AI Knowledge Sources Found</label>
                         <div className="flex flex-wrap gap-2">
                             {groundingSources.map((source, i) => (
                                 <a 
                                    key={i} 
                                    href={source.uri} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="flex items-center gap-1 text-[10px] bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 px-2 py-1 rounded border border-blue-500/10 transition-colors"
                                 >
                                     <ExternalLink size={8}/> {source.title?.substring(0, 20)}...
                                 </a>
                             ))}
                         </div>
                     </div>
                 )}

                 <div className="pt-4">
                    <button
                        type="submit"
                        disabled={!productName || productImages.length === 0 || isAnalyzing}
                        className="w-full py-4 bg-gradient-to-r from-primary to-purple-600 hover:from-primaryHover hover:to-purple-700 text-white text-lg font-bold rounded-2xl shadow-xl shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02] flex items-center justify-center gap-3"
                    >
                        {isAnalyzing ? "Researching..." : "Enter Creative Studio"} <CheckCircle2 size={20} />
                    </button>
                 </div>
            </div>
        </div>
      </form>
    </div>
  );
};

export default StepOnboarding;