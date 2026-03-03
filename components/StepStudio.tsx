import React, { useState, useEffect, useRef, useMemo } from 'react';
import { BrandProfile, Product, ChatMessage, CreativeConfig, GeneratedImage, GeneratedVideo, CreativeTheme, SmartProp, LightingMood, CameraConfig, ModelAttributes, CopyOption, RenderEngine, InspirationCard, LayoutMode, AspectRatio, BatchOptions, MarketingContentType } from '../types';
import { generateProductImage, generateQuickCopy, generateSurpriseConfig, generateMarketingCopy, generateCinematicVideo, generate360SpinVideo, generateBatchConfigs, generateMassConcepts, enhancePrompt, refineProductImage, generateChaosConcepts, generateStorySequence, editProductImage } from '../services/geminiService';
import { saveToGallery, learnMistake, getGallery, getAIKnowledge, AIKnowledge, removeMistake, resetBrain, saveToHistory, getHistory } from '../services/storageService';
import ModelSelector from './ModelSelector';
import SocialPreview from './SocialPreview';
import { useToast } from './Toast';
import { 
  Wand2, Download, History, Palette, Layers, Type, Sparkles, 
  Leaf, Sun, Monitor, Image as ImageIcon, Search, RefreshCw, X,
  LayoutTemplate, Move, BrainCircuit, Share2, Instagram, Loader2, AlertCircle, Shuffle, ImagePlus, Sliders, Lock, Unlock,
  Grid, Droplets, Mountain, Flower, Box, CloudFog, Flame, Circle, Camera, Aperture, Eye, User, Sparkle, SplitSquareHorizontal, Dna, FileText, CheckCircle2, Megaphone, Film, PlayCircle, Video, Maximize, Minimize, Cpu, Rotate3D, Bug, MessageSquareWarning, Compass, PenTool, Code, Zap, Tag, Star,
  RotateCw, Play, Pause, ZoomIn, Settings2, UploadCloud, RotateCcw, LayoutDashboard, Newspaper, ScanLine, Ticket, Plus, Utensils, Coffee, Wine, Paintbrush, StickyNote, Rocket, GraduationCap, Send, Hammer, Upload, Globe, MessageSquare, UtensilsCrossed, CalendarHeart, HeartHandshake, PackagePlus, Cookie, Wheat, Home, Heart, AlertTriangle, Brain, Trash2,
  ArrowRight, FlipHorizontal, PackagePlus as NewProduct, Gauge, Minus, ChevronRight, Copy, Dices, Radio, Terminal, Activity, Binary, Waves, StopCircle, Brush, Eraser, PenLine, Repeat, Microscope, Hand, ShieldCheck, Columns, Target
} from 'lucide-react';

interface Props {
  brand: BrandProfile;
  product: Product;
  initialConfig: CreativeConfig;
  onBack: () => void; // Navigation to Wizard (Step 2)
  onRestart: () => void; // Navigation to Start (Step 1)
}

const INSPIRATION_DB: InspirationCard[] = [
    // --- OKIST / SNACK SPECIALS ---
    { id: 'okist_1', title: 'Cookie Stack Hero', category: 'Food', color: 'from-amber-700 to-orange-900', icon: Cookie, promptSnippet: "Macro shot of a perfect stack of cookies, falling crumbs, warm milk glass background, soft bakery lighting.", config: { theme: 'Gourmet Bakery', mood: 'Golden Hour', renderEngine: 'Macro Detail', layoutMode: 'Standard', backgroundDescription: 'Rustic wooden table with scattered flour and chocolate chunks' } },
    { id: 'okist_2', title: 'Chivada Explosion', category: 'Food', color: 'from-yellow-500 to-red-600', icon: Wheat, promptSnippet: "Dynamic explosion of chivada mix, flying curry leaves, fried nuts, spices suspended in air.", config: { theme: 'Pop Art', mood: 'Studio Bright', renderEngine: 'Photon Hyper-Real', layoutMode: 'Ingredient Breakdown', backgroundDescription: 'Solid vibrant yellow background' } },
    
    // --- STREETWEAR SPECIALS ---
    { id: 'street_1', title: 'Dark Celestial', category: 'Fashion', color: 'from-gray-900 to-black', icon: User, promptSnippet: "Dark moody streetwear, rim lighting, text on fabric, paisley pattern, mysterious vibe.", config: { theme: 'Cyberpunk City', mood: 'Moody/Dark', renderEngine: 'Cinematic Grade', layoutMode: 'Streetwear Poster', backgroundDescription: 'Dark grey studio with atmospheric fog and rim lighting', textOverlay: { enabled: true, headline: "DARK CELESTIAL", subheading: "LIMITED EDITION", font: 'Bold Display', color: 'White', position: 'Center' } } },
    
    // --- GENERAL / CREATIVE ---
    { id: 'fash_1', title: 'Vogue Street', category: 'Fashion', color: 'from-red-600 to-gray-900', icon: User, promptSnippet: "NYC street style, bokeh traffic, leather", config: { theme: 'Vogue Editorial', mood: 'Cinematic Teal/Orange', renderEngine: 'Cinematic Grade', backgroundDescription: 'Busy NYC street crossing with yellow taxi bokeh', presentation: 'On Model', modelSettings: { pose: 'Walking dynamic', demographic: 'Fashion Model' } } },
    { id: 'tech_1', title: 'Apple White', category: 'Tech', color: 'from-gray-100 to-white', icon: Monitor, promptSnippet: "Pure white, soft reflection, premium tech", config: { theme: 'Modern Minimal', mood: 'Studio Bright', renderEngine: 'E-Commerce Clean', backgroundDescription: 'Pure white surface with soft softbox lighting', elements: ['Glass Prism'] } },
];

const LAYOUTS: { id: LayoutMode; label: string; desc: string; icon: any }[] = [
    // --- STORYTELLING MODES (NEW) ---
    { id: 'How to Use', label: 'How to Use / Action', desc: 'Active demonstration of product use.', icon: Hand },
    { id: 'Production Story', label: 'How It\'s Made', desc: 'Raw ingredients & process deconstruction.', icon: Microscope },
    { id: 'Benefit Visualization', label: 'Benefit Metaphor', desc: 'Visual metaphor for core benefit (speed, soft, etc).', icon: ShieldCheck },
    { id: 'Before/After Split', label: 'Before/After', desc: 'Dramatic comparison split.', icon: Columns },

    // --- NEW MODES ---
    { id: 'Ingredient Breakdown', label: 'Ingredient Banner', desc: 'Exploded view of ingredients.', icon: UtensilsCrossed },
    { id: 'Lifestyle Action', label: 'People Eating/Using', desc: 'Real people enjoying the product.', icon: HeartHandshake },
    { id: 'Eco-Hero', label: 'Eco-Friendly Hero', desc: 'Nature-forward, sustainable vibe.', icon: Leaf },
    { id: 'Seasonal Celebration', label: 'Seasonal/Holiday', desc: 'Adapts to current holidays.', icon: CalendarHeart },
    { id: 'Combo Group Shot', label: 'Combo Group Shot', desc: 'Balanced arrangement for multiple products.', icon: PackagePlus },
    
    // --- EXISTING ---
    { id: 'Standard', label: 'Standard', desc: 'Balanced product focus.', icon: LayoutTemplate },
    { id: 'Editorial Cover', label: 'Editorial Magazine', desc: 'Vogue style, depth.', icon: Newspaper },
    { id: 'Feature Map', label: 'Feature Map', desc: 'Clean space for lines & specs.', icon: ScanLine },
    { id: 'Streetwear Poster', label: 'Streetwear Grunge', desc: 'Chaotic, fish-eye, collage.', icon: Ticket },
    { id: 'Mirror Reflection', label: 'Mirror Reflection', desc: 'Front view + Back view.', icon: FlipHorizontal },
    { id: 'Fabric Detail Collage', label: 'Fabric Detail', desc: 'Main shot + macro circles.', icon: ZoomIn },
];

const THEMES: { id: CreativeTheme; label: string; color: string }[] = [
    { id: 'Gourmet Bakery', label: 'Gourmet Bakery', color: 'bg-orange-400' },
    { id: 'Modern Minimal', label: 'Modern Minimal', color: 'bg-gray-200' },
    { id: 'Eco/Organic', label: 'Eco / Organic', color: 'bg-green-500' },
    { id: 'Luxury Gold', label: 'Luxury Gold', color: 'bg-yellow-500' },
    { id: 'Shabari Signature', label: 'Shabari Signature', color: 'bg-emerald-600' },
    { id: 'Rustic Farm', label: 'Rustic Farm', color: 'bg-amber-700' },
    { id: 'Neon Cyber', label: 'Neon Cyber', color: 'bg-purple-500' },
    { id: 'Pastel Dream', label: 'Pastel Dream', color: 'bg-pink-300' },
    { id: 'Industrial', label: 'Industrial', color: 'bg-gray-600' },
    { id: 'Vogue Editorial', label: 'Vogue Editorial', color: 'bg-red-600' },
    { id: 'Cyberpunk City', label: 'Cyberpunk City', color: 'bg-blue-600' },
    { id: 'Zen Garden', label: 'Zen Garden', color: 'bg-teal-400' },
    { id: 'Pop Art', label: 'Pop Art', color: 'bg-yellow-400' },
];

const ENGINES: { id: RenderEngine; description: string; icon: any }[] = [
    { id: 'Photon Hyper-Real', description: 'Photorealistic standard. Balanced light and texture.', icon: Camera },
    { id: 'Cinematic Grade', description: 'Artistic, dramatic lighting, depth of field.', icon: Film },
    { id: 'E-Commerce Clean', description: 'Pure white/neutral background, sharp focus.', icon: Box },
    { id: 'Macro Detail', description: 'Extreme close-up on texture and ingredients.', icon: ZoomIn },
];

const MARKETING_TYPES: MarketingContentType[] = [
    'Viral Social Post', 'Product Infographic', 'Promotional Offer', 'Instagram Story',
    'Testimonial Style', 'Lifestyle Integration', 'Luxury Editorial', 'Comparison Split', 
    'Meme / Fun'
];

const PROP_LIBRARY: Record<string, string[]> = {
    'Okist Specials (Snacks)': ['Curry Leaves', 'Fried Cashews', 'Chili Peppers', 'Coriander', 'Mustard Seeds', 'Oats', 'Honey Dipper', 'Almonds', 'Raisins', 'Chocolate Chips', 'Cookie Crumbs', 'Glass of Milk', 'Masala Spoons'],
    'Fresh Ingredients (Food)': ['Fresh Mint Leaves', 'Water Splash', 'Ice Cubes', 'Lemon Slices', 'Whole Spices', 'Basil Leaves', 'Coconut Half', 'Fresh Berries', 'Ginger Slices', 'Honey Drizzle', 'Vanilla Bean', 'Cinnamon Sticks', 'Sea Salt Piles'],
    'Nature & Eco': ['Mossy Rock', 'River Stone', 'Dried Flowers', 'Palm Leaf Shadow', 'Driftwood', 'Tree Bark', 'Monstera Leaf', 'Sand Texture', 'Water Ripples', 'Sunlight Beams (God Rays)', 'Fern Leaves'],
    'Luxury & Decor': ['Gold Flakes', 'Silk Fabric', 'Marble Surface', 'Velvet Cloth', 'Antique Brass', 'Glass Prism', 'Mirror Reflection', 'Candle Light', 'Pearl Necklace', 'Perfume Bottle'],
    'Streetwear & Grunge': ['Silver Chains', 'Neon Tubes', 'Concrete Block', 'Old TV', 'Spray Paint', 'Safety Pins', 'Wire Mesh', 'Plastic Wrap', 'Scaffolding', 'Broken Glass'],
    'Kitchen & Lifestyle': ['Wooden Cutting Board', 'Linen Napkin', 'Ceramic Bowl', 'Silver Spoon', 'Morning Coffee', 'Kitchen Knife', 'Marble Countertop', 'Baking Flour Scatter']
};

const StepStudio: React.FC<Props> = ({ brand, product, initialConfig, onBack, onRestart }) => {
  const { showToast } = useToast(); 
  
  const [config, setConfig] = useState<CreativeConfig>({
      ...initialConfig,
      renderEngine: 'Photon Hyper-Real', 
      promptMagic: true, 
      layoutMode: initialConfig.layoutMode || 'Standard',
      creativityLevel: 'Balanced',
      camera: initialConfig.camera || { angle: 'Eye-Level', lens: 'Standard (50mm)', aperture: 'f/1.8 (Blurry Background)' },
      modelAttributes: initialConfig.modelAttributes || {
          ethnicity: 'Indian', age: 'Young Adult', gender: 'Female', 
          bodyType: 'Slim', hairStyle: 'Long & Flowing', hairColor: 'Black', styling: 'Traditional',
          skinTexture: 'Natural (Pores)', makeupLook: 'No Makeup'
      }
  });
  
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [gallery, setGallery] = useState<GeneratedImage[]>([]);
  const [brainContext, setBrainContext] = useState<ChatMessage[]>([]); 
  const [knowledge, setKnowledge] = useState<AIKnowledge | null>(null);
  
  const [activeImage, setActiveImage] = useState<GeneratedImage | null>(null);
  const [activeVideo, setActiveVideo] = useState<GeneratedVideo | null>(null);
  const [storyModeImages, setStoryModeImages] = useState<GeneratedImage[]>([]); // New state for story batch
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isMassGenerating, setIsMassGenerating] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [massGenCount, setMassGenCount] = useState(0);
  const [massGenStatus, setMassGenStatus] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [isUpscaling, setIsUpscaling] = useState(false);

  const [isRefreshingText, setIsRefreshingText] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [isCanvasFit, setIsCanvasFit] = useState(true);
  
  // Feedback / Mistake Learning
  const [isMistakeMode, setIsMistakeMode] = useState(false);
  const [mistakePoint, setMistakePoint] = useState<{x: number, y: number} | null>(null);
  const [mistakeInput, setMistakeInput] = useState('');
  
  // INPAINT / EDIT STATE
  const [isEditMode, setIsEditMode] = useState(false);
  const [editPrompt, setEditPrompt] = useState("");
  const [brushSize, setBrushSize] = useState(30);
  const [isDrawing, setIsDrawing] = useState(false);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [maskHasContent, setMaskHasContent] = useState(false);
  const [inpaintTool, setInpaintTool] = useState<'brush' | 'eraser'>('brush'); 

  // Batch Mode
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchOptions, setBatchOptions] = useState<BatchOptions>({
      customInstructions: "",
      avoidElements: "Steam, Smoke, Distorted Text",
      count: 4
  });

  // Campaign & Video State
  const [isGeneratingCopy, setIsGeneratingCopy] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [showSocialPreview, setShowSocialPreview] = useState(false);
  const [generatedCopies, setGeneratedCopies] = useState<CopyOption[]>([]);
  const [videoPrompt, setVideoPrompt] = useState('');
  
  // MANUAL MODE STATE
  const [rawPrompt, setRawPrompt] = useState('');
  const [magicFixLoading, setMagicFixLoading] = useState(false);

  // FEATURE #7: TEXT TO LAYOUT
  const [customLayoutPrompt, setCustomLayoutPrompt] = useState('');

  // CHAT / REFINEMENT STATE
  const [chatInput, setChatInput] = useState('');

  // 360 SPIN STATE
  const [spinImages, setSpinImages] = useState<{front?: string, side?: string, back?: string}>({});
  const [generatedSpinVideo, setGeneratedSpinVideo] = useState<string | null>(null);
  
  // DISCOVER SEARCH STATE
  const [discoverSearch, setDiscoverSearch] = useState('');
  const [discoverFilter, setDiscoverFilter] = useState<'All' | 'Nature' | 'Fashion' | 'Tech' | 'Luxury' | 'Festive' | 'Food'>('All');

  // ANIMATION STATE (CHAOS TERMINAL)
  const [isChaosMode, setIsChaosMode] = useState(false);
  const [chaosPhase, setChaosPhase] = useState(0);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [glitchActive, setGlitchActive] = useState(false);

  // ANIMATION STATE (STORY MODE)
  const [storyIntroPhase, setStoryIntroPhase] = useState(0); // 0-7
  const [isStoryGenerating, setIsStoryGenerating] = useState(false);
  const [storyGenMessage, setStoryGenMessage] = useState('');

  const [activeTab, setActiveTab] = useState<'discover' | 'gallery' | 'manual' | 'spin360' | 'themes' | 'elements' | 'text' | 'ref' | 'advanced' | 'model' | 'brand' | 'motion' | 'engine' | 'layout' | 'brain' | 'inpaint' | 'strategy'>('discover');
  const [propSearch, setPropSearch] = useState('');
  const [activePropCategory, setActivePropCategory] = useState<string>('Okist Specials (Snacks)');
  
  const refInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Initial Auto-Generate & Load Data (Async)
  useEffect(() => {
    getHistory().then(loadedHistory => {
        setHistory(loadedHistory);
        if (loadedHistory.length > 0) {
            setActiveImage(loadedHistory[0]);
        } else {
            handleGenerate();
        }
    });
    
    getGallery().then(loadedGallery => {
        setGallery(loadedGallery);
    });
  }, []);

  useEffect(() => {
      if (activeTab === 'brain') {
          getAIKnowledge().then(setKnowledge);
      }
      // Reset Inpaint Canvas when switching tabs
      if (activeTab === 'inpaint') {
          clearMask();
      }
  }, [activeTab]);

  useEffect(() => {
      if (activeImage?.config) {
          setConfig(prev => ({
              ...prev,
              textOverlay: activeImage.config.textOverlay
          }));
      }
      clearMask();
  }, [activeImage]);

  // INTERACTIVE BACKGROUND MOUSE EFFECT
  useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
          if (containerRef.current) {
              const rect = containerRef.current.getBoundingClientRect();
              setMousePos({
                  x: e.clientX - rect.left,
                  y: e.clientY - rect.top
              });
          }
      };
      
      window.addEventListener('mousemove', handleMouseMove);
      return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // CANVAS DRAWING LOGIC (INPAINT)
  const startDrawing = (e: React.MouseEvent) => {
      if (activeTab !== 'inpaint' || !maskCanvasRef.current) return;
      setIsDrawing(true);
      setMaskHasContent(true);
      draw(e);
  };

  const draw = (e: React.MouseEvent) => {
      if (!isDrawing || !maskCanvasRef.current) return;
      
      const canvas = maskCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (canvas.width / rect.width);
      const y = (e.clientY - rect.top) * (canvas.height / rect.height);
      
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.strokeStyle = inpaintTool === 'eraser' ? 'rgba(255, 100, 100, 0.8)' : 'white'; 
      
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
  };

  const stopDrawing = () => {
      setIsDrawing(false);
      const ctx = maskCanvasRef.current?.getContext('2d');
      ctx?.beginPath();
  };

  const clearMask = () => {
      const canvas = maskCanvasRef.current;
      if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
          setMaskHasContent(false);
      }
  };

  // Ensure canvas is sized correctly when image loads
  const handleImageLoad = () => {
      if (maskCanvasRef.current && imageRef.current) {
          maskCanvasRef.current.width = imageRef.current.naturalWidth;
          maskCanvasRef.current.height = imageRef.current.naturalHeight;
          clearMask();
      }
  };

  const handleInpaintGenerate = async () => {
      if (!activeImage) return;
      
      let finalPrompt = editPrompt;
      if (inpaintTool === 'eraser') {
          finalPrompt = "Seamlessly remove the object covered by the mask. Reconstruct the background context behind it to look natural and empty. Do not replace it with anything.";
      } else if (!editPrompt) {
          return showToast("Please describe the edit.", "warning");
      }

      setIsGenerating(true);
      
      try {
          let maskDataUrl: string | null = null;
          if (maskHasContent && maskCanvasRef.current) {
              const tempCanvas = document.createElement('canvas');
              tempCanvas.width = maskCanvasRef.current.width;
              tempCanvas.height = maskCanvasRef.current.height;
              const tCtx = tempCanvas.getContext('2d');
              if (tCtx) {
                  tCtx.fillStyle = 'black';
                  tCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
                  tCtx.drawImage(maskCanvasRef.current, 0, 0);
                  tCtx.globalCompositeOperation = 'source-in';
                  tCtx.fillStyle = 'white';
                  tCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
              }
              maskDataUrl = tempCanvas.toDataURL('image/png');
          }
          
          const newUrl = await editProductImage(activeImage.url, maskDataUrl, finalPrompt);
          
          const newImage: GeneratedImage = {
              url: newUrl,
              prompt: `Edit (${inpaintTool}): ${finalPrompt}`,
              config: activeImage.config,
              timestamp: Date.now()
          };
          
          setHistory(prev => [newImage, ...prev]);
          saveToHistory(newImage);
          setActiveImage(newImage);
          setEditPrompt("");
          clearMask();
          showToast(inpaintTool === 'eraser' ? "Object removed!" : "Edit complete!", "success");
      } catch (e) {
          console.error("Edit failed", e);
          showToast("Failed to edit image.", "error");
      } finally {
          setIsGenerating(false);
      }
  };

  const handleCustomLayoutApply = () => {
      if (!customLayoutPrompt) return;
      setConfig(prev => ({
          ...prev,
          layoutMode: customLayoutPrompt, 
          customStyleDescription: `Layout Requirement: ${customLayoutPrompt}.`
      }));
      showToast("Custom Layout Applied!", "success");
  }

  // CHAOS MODE DATA STREAM LOGIC
  useEffect(() => {
      if (isChaosMode) {
          const techWords = [
              "ISO 100", "APERTURE f/1.4", "RENDER: OCTANE", "POLY_COUNT: INF", 
              "LIGHT: VOLUMETRIC", "TEXTURE: 8K", "STYLE: VAPORWAVE", "MODE: SURREAL",
              "COLOR: #FF0055", "ENV: CYBERPUNK", "LENS: 85MM", "SEED: RANDOM",
              "NEURAL_NET: ACTIVE", "MEMORY: FLUSHED", "PATTERN: FRACTAL", "NOISE: 0.2",
              "RAY_TRACING: ON", "GLOBAL_ILLUM: MAX", "DEPTH: Z-BUFFER", "MATRIX: LOADED"
          ];

          const interval = setInterval(() => {
              const newLog = techWords[Math.floor(Math.random() * techWords.length)] + " // " + Math.random().toString(16).substring(2, 8).toUpperCase();
              setTerminalLogs(prev => [newLog, ...prev].slice(0, 40)); 
          }, 100);

          const glitchInterval = setInterval(() => {
              if (Math.random() > 0.7) {
                  setGlitchActive(true);
                  setTimeout(() => setGlitchActive(false), 150);
              }
          }, 2000);

          return () => {
              clearInterval(interval);
              clearInterval(glitchInterval);
          };
      } else {
          setTerminalLogs([]);
      }
  }, [isChaosMode]);

  const filteredInspiration = useMemo(() => {
      let items = INSPIRATION_DB;
      if (discoverSearch) {
          const lower = discoverSearch.toLowerCase();
          items = items.filter(i => i.title.toLowerCase().includes(lower) || i.promptSnippet.toLowerCase().includes(lower));
      }
      if (discoverFilter !== 'All') {
          items = items.filter(i => i.category === discoverFilter || (discoverFilter === 'Luxury' && i.category === 'Luxury'));
      }
      return items;
  }, [discoverSearch, discoverFilter]);

  const handleStop = () => {
      if (abortControllerRef.current) {
          abortControllerRef.current.abort();
          abortControllerRef.current = null;
      }
      setIsGenerating(false);
      setIsMassGenerating(false);
      setIsStoryGenerating(false);
      setMassGenStatus("");
      showToast("Generation Cancelled", "info");
  };

  const handleGenerate = async (instruction?: string) => {
    setIsGenerating(true);
    setActiveVideo(null); 
    
    try {
        const currentContext = [...brainContext];
        if (instruction) currentContext.push({ role: 'user', content: instruction });

        const activeConfig = { ...config };
        if (activeTab === 'manual' && rawPrompt.trim()) {
            activeConfig.rawPromptOverride = rawPrompt;
        } else {
            activeConfig.rawPromptOverride = undefined;
        }

        const result = await generateProductImage(brand, product, activeConfig, instruction, currentContext);
        
        setRawPrompt(result.prompt);
        setBrainContext([...currentContext, { role: 'assistant', content: result.prompt }]);

        const newImage: GeneratedImage = {
            url: result.url,
            prompt: result.prompt,
            config: { ...config }, 
            timestamp: Date.now()
        };
        
        setHistory(prev => [newImage, ...prev]);
        saveToHistory(newImage);
        
        setActiveImage(newImage);
        setIsCompareMode(false); 
        setChatInput(''); 
    } catch (err) {
      console.error(err);
      showToast("Generation failed. Please try again.", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleChaosLaunch = () => {
      setShowBatchModal(false);
      setIsChaosMode(true);
      setChaosPhase(0);
      
      const timeline = [
          { t: 0, p: 1 }, 
          { t: 5000, p: 2 }, 
          { t: 12000, p: 3 }, 
          { t: 18000, p: 4 }, 
          { t: 22000, p: 5 }, 
          { t: 25000, action: () => {
              setIsChaosMode(false);
              executeMassGeneration('chaos');
          }}
      ];

      timeline.forEach(step => {
          setTimeout(() => {
              if (step.p) setChaosPhase(step.p);
              if (step.action) step.action();
          }, step.t);
      });
  };

  const handleStoryLaunch = () => {
      setShowBatchModal(false);
      setStoryIntroPhase(1);
      
      const timeline = [
          { t: 0, p: 1 }, 
          { t: 2000, p: 2 }, 
          { t: 4000, p: 3 }, 
          { t: 5000, p: 4 }, 
          { t: 7000, p: 5 }, 
          { t: 9000, p: 6 }, 
          { t: 11000, p: 7 }, 
          { t: 14000, action: () => {
              setStoryIntroPhase(0);
              executeStoryMode();
          }}
      ];

      timeline.forEach(step => {
          setTimeout(() => {
              if (step.p) setStoryIntroPhase(step.p);
              if (step.action) step.action();
          }, step.t);
      });
  };

  const executeStoryMode = async () => {
      if (isMassGenerating) return;
      
      abortControllerRef.current = new AbortController();
      setIsMassGenerating(true);
      setIsStoryGenerating(true);
      setMassGenCount(0);
      setStoryGenMessage("Designing Product Carousel...");
      
      const newStoryBatch: GeneratedImage[] = [];

      try {
          const storySequence = await generateStorySequence(product, brand, config);
          if (storySequence.length === 0) {
              showToast("Failed to create story structure.", "error");
              setIsMassGenerating(false);
              setIsStoryGenerating(false);
              return;
          }

          const copyPromise = generateMarketingCopy(product, brand, storySequence[0]);

          for (let i = 0; i < storySequence.length; i++) {
              if (abortControllerRef.current?.signal.aborted) break;
              setMassGenCount(i + 1);
              setStoryGenMessage(`Rendering Slide ${i+1}: ${storySequence[i]._batchId}...`);
              
              try {
                  const stableConfig = {
                      ...storySequence[i],
                      productImage: config.productImage,
                      productImages: config.productImages,
                      faceReferenceImage: config.faceReferenceImage
                  };

                  const res = await generateProductImage(brand, product, stableConfig, undefined, [], false); 
                  
                  const newImg: GeneratedImage = {
                      url: res.url,
                      prompt: res.prompt,
                      config: stableConfig,
                      timestamp: Date.now() + i
                  };
                  
                  newStoryBatch.push(newImg);
                  setHistory(prev => [newImg, ...prev]); 
                  saveToHistory(newImg);
                  
                  if (i === 0) setActiveImage(newImg);
              } catch(e) {
                  console.error("Frame failed", e);
              }
          }
          
          if (!abortControllerRef.current?.signal.aborted) {
              setStoryGenMessage("Finalizing Carousel...");
              const copies = await copyPromise;
              setGeneratedCopies(copies);
              setStoryModeImages(newStoryBatch); 
              setShowSocialPreview(true);
          }

      } catch (e) {
          console.error(e);
      } finally {
          setIsMassGenerating(false);
          setIsStoryGenerating(false);
          setMassGenStatus("");
          if (!abortControllerRef.current?.signal.aborted) {
              showToast("Story Carousel Ready!", "success");
          }
      }
  };

  const executeMassGeneration = async (mode: 'standard' | 'chaos' = 'standard') => {
      if (isMassGenerating) {
          handleStop();
          return;
      }
      
      abortControllerRef.current = new AbortController();
      setShowBatchModal(false);
      setIsMassGenerating(true);
      setMassGenCount(0);
      setMassGenStatus(mode === 'chaos' ? "Unleashing Total Chaos..." : "Brainstorming Campaign Strategy...");
      
      try {
          const concepts = mode === 'chaos' 
              ? await generateChaosConcepts(product, brand, config) 
              : await generateMassConcepts(product, brand, config);

          if (concepts.length === 0) {
              showToast("AI Brainstorming failed.", "error");
              setIsMassGenerating(false);
              return;
          }

          for (let i = 0; i < concepts.length; i++) {
              if (abortControllerRef.current?.signal.aborted) break;
              setMassGenCount(i + 1);
              // @ts-ignore
              const campName = concepts[i].campaignName || (mode === 'chaos' ? `Chaos Divergence #${i+1}` : `Campaign Shot ${i+1}`);
              setMassGenStatus(`Processing: ${campName}...`);
              
              try {
                  const stableConfig = {
                      ...concepts[i],
                      productImage: config.productImage,
                      productImages: config.productImages,
                      faceReferenceImage: config.faceReferenceImage
                  };

                  const res = await generateProductImage(brand, product, stableConfig, undefined, [], mode === 'chaos');
                  
                  const newImg: GeneratedImage = {
                      url: res.url,
                      prompt: res.prompt,
                      config: stableConfig,
                      timestamp: Date.now() + i
                  };
                  
                  setHistory(prev => [newImg, ...prev]); 
                  saveToHistory(newImg);
                  
                  if (i === 0) setActiveImage(newImg); 
              } catch(e) {
                  console.error("Batch item failed", e);
              }
          }

      } catch (e: any) {
          console.error(e);
      } finally {
          setIsMassGenerating(false);
          setMassGenStatus("");
          if (!abortControllerRef.current?.signal.aborted) {
              showToast("Mass generation complete!", "success");
          }
      }
  };

  const executeBatch = async (strategy: 'diverse' | 'consistent') => {
      setShowBatchModal(false);
      setIsGenerating(true);
      try {
          const count = batchOptions.count;
          const promises = [];
          
          if (strategy === 'diverse') {
              const smartConfigs = await generateBatchConfigs(product, brand, config, batchOptions);
              for (const smartConf of smartConfigs) {
                  const stableConfig = {
                      ...smartConf,
                      productImage: config.productImage,
                      productImages: config.productImages
                  };
                  promises.push(generateProductImage(brand, product, stableConfig, undefined, brainContext));
              }
          } else {
              const consistentConfig = { ...config, batchOptions: batchOptions };
              for (let i = 0; i < count; i++) {
                  promises.push(generateProductImage(brand, product, consistentConfig, `Batch Variation ${i+1}`, brainContext));
              }
          }

          const results = await Promise.all(promises);
          
          const newImages = results.map((r, idx) => ({
              url: r.url,
              prompt: r.prompt,
              config: config,
              timestamp: Date.now() + idx
          }));

          setHistory(prev => [...newImages, ...prev]);
          for (const img of newImages) saveToHistory(img);
          
          setActiveImage(newImages[0]);
          showToast(`Batch generated ${count} images!`, "success");

      } catch (e) {
          console.error("Batch failed", e);
          showToast("Batch generation failed.", "error");
      } finally {
          setIsGenerating(false);
      }
  };

  const handleRefImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setConfig(prev => ({...prev, styleReferenceImage: reader.result as string}));
              showToast("Reference Mode Activated", "info");
          };
          reader.readAsDataURL(file);
      }
  };
  
  const handleEnhance = async () => {
      if (!activeImage) return;
      setIsUpscaling(true);
      try {
          const newUrl = await refineProductImage(activeImage.url, activeImage.prompt);
          const newImage: GeneratedImage = {
              url: newUrl,
              prompt: activeImage.prompt,
              config: activeImage.config,
              timestamp: Date.now()
          };
          setHistory(prev => [newImage, ...prev]);
          saveToHistory(newImage);
          setActiveImage(newImage);
          showToast("Image refined successfully!", "success");
      } catch(e) {
          console.error(e);
          showToast("Enhancement failed.", "error");
      } finally {
          setIsUpscaling(false);
      }
  };
  
  const handleSaveToGallery = async () => {
      if (activeImage && await saveToGallery(activeImage)) {
          setGallery(await getGallery());
          showToast("Saved to Gallery!", "success");
      }
  };
  
  const handleCampaignLaunch = async () => {
    if (!activeImage) return;
    setIsGeneratingCopy(true);
    try {
        const copies = await generateMarketingCopy(product, brand, activeImage.config);
        setGeneratedCopies(copies);
        setStoryModeImages([]); 
        setShowSocialPreview(true);
    } catch(e) { console.error(e); }
    finally { setIsGeneratingCopy(false); }
  };

  const handleVideoGenerate = async (promptOverride?: string) => {
    if (!activeImage) return;
    setIsGeneratingVideo(true);
    try {
        const ratio = activeImage.config.aspectRatio === '9:16' || activeImage.config.aspectRatio === '9:21' ? '9:16' : '16:9';
        const promptToUse = promptOverride || videoPrompt || "Cinematic product video, smooth motion, high quality.";
        const videoUrl = await generateCinematicVideo(activeImage.url, promptToUse, ratio);
        const newVideo: GeneratedVideo = {
            url: videoUrl,
            prompt: promptToUse,
            timestamp: Date.now(),
            parentImageId: activeImage.url
        };
        setActiveVideo(newVideo);
        showToast("Video generated successfully!", "success");
    } catch (e) {
        showToast("Video generation failed.", "error");
    } finally {
        setIsGeneratingVideo(false);
    }
  };

  const handleMagicFix = async () => {
      if (!rawPrompt) return;
      setMagicFixLoading(true);
      try {
          const enhanced = await enhancePrompt(rawPrompt);
          setRawPrompt(enhanced);
          showToast("Prompt enhanced", "success");
      } finally {
          setMagicFixLoading(false);
      }
  }

  const handleShuffle = async () => {
    setIsShuffling(true);
    try {
        const newConfig = await generateSurpriseConfig(product, brand, config.productImage);
        setConfig(newConfig);
        const result = await generateProductImage(brand, product, newConfig);
        const newImage = { url: result.url, prompt: result.prompt, config: newConfig, timestamp: Date.now() };
        setHistory(prev => [newImage, ...prev]);
        saveToHistory(newImage);
        setActiveImage(newImage);
    } catch(e) { console.error(e); }
    finally { setIsShuffling(false); }
  }

  const handleCanvasClick = (e: React.MouseEvent) => {
      if (isMistakeMode && activeImage && !mistakePoint) {
          const rect = e.currentTarget.getBoundingClientRect();
          setMistakePoint({ x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 });
      }
  };
  
  const submitMistake = () => {
    if (mistakeInput && mistakePoint) {
        learnMistake(mistakeInput);
        setMistakeInput('');
        setMistakePoint(null);
        setIsMistakeMode(false);
        getAIKnowledge().then(setKnowledge);
        showToast("Mistake learned.", "success");
    }
  };

  const handleDeleteMistake = async (mistake: string) => {
      await removeMistake(mistake);
      const updated = await getAIKnowledge();
      setKnowledge(updated);
      showToast("Mistake removed", "info");
  };

  const handleResetBrain = async () => {
      await resetBrain();
      const updated = await getAIKnowledge();
      setKnowledge(updated);
      showToast("AI Memory Reset", "info");
  };
  
  const executeDownload = async (is4k: boolean) => {
      if (!activeImage) return;
      setIsUpscaling(true);
      try {
          let downloadUrl = activeImage.url;
          let filename = `lumina-${product.name}-${Date.now()}.png`;

          if (is4k) {
              const img = new Image();
              img.crossOrigin = "anonymous";
              await new Promise((resolve) => {
                  img.onload = resolve;
                  img.src = activeImage.url;
              });

              const canvas = document.createElement('canvas');
              const targetScale = 2; 
              canvas.width = img.width * targetScale;
              canvas.height = img.height * targetScale;
              
              const ctx = canvas.getContext('2d');
              if (ctx) {
                  ctx.imageSmoothingEnabled = true;
                  ctx.imageSmoothingQuality = 'high';
                  
                  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                  
                  downloadUrl = canvas.toDataURL('image/png', 1.0); 
                  filename = `lumina-${product.name}-4k-upscaled-${Date.now()}.png`;
              }
          }
          const link = document.createElement('a');
          link.href = downloadUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
      } catch (e) {
          showToast("Download failed.", "error");
      } finally {
          setIsUpscaling(false);
          setShowDownloadModal(false);
      }
  };
  
  const handleSpinImageUpload = (key: 'front' | 'side' | 'back') => (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => setSpinImages(prev => ({...prev, [key]: reader.result as string}));
          reader.readAsDataURL(file);
      }
  };
  
  const handleGenerateSpin = async () => {
      const imagesToUse = [spinImages.front, spinImages.side, spinImages.back].filter(Boolean) as string[];
      if (imagesToUse.length === 0 && config.productImage) imagesToUse.push(config.productImage);
      if (imagesToUse.length === 0) return showToast("Upload images first", "warning");
      
      setIsGeneratingVideo(true);
      try {
          const url = await generate360SpinVideo(imagesToUse);
          setGeneratedSpinVideo(url);
      } catch(e) { showToast("Spin gen failed", "error"); }
      finally { setIsGeneratingVideo(false); }
  };

  const applyInspiration = (item: InspirationCard) => {
      setConfig(prev => ({ ...prev, ...item.config, customStyleDescription: undefined }));
      showToast(`Applying ${item.title}...`, "info");
      setTimeout(() => handleGenerate(), 100);
  };

  const toggleProp = (prop: string) => {
      setConfig(prev => {
          const exists = prev.elements.includes(prop);
          return { ...prev, elements: exists ? prev.elements.filter(e => e !== prop) : [...prev.elements, prop] };
      });
  };

  const handleRefreshText = async () => {
      setIsRefreshingText(true);
      try {
          const { headline, subheading } = await generateQuickCopy(product, brand);
          setConfig(prev => ({
              ...prev,
              textOverlay: {
                  ...prev.textOverlay,
                  headline,
                  subheading
              }
          }));
          showToast("Text generated!", "success");
      } catch (e) {
          console.error(e);
          showToast("Failed to generate text", "error");
      } finally {
          setIsRefreshingText(false);
      }
  };

  const getFilteredProps = () => {
      if (propSearch) {
          const lower = propSearch.toLowerCase();
          return Object.values(PROP_LIBRARY).flat().filter(p => p.toLowerCase().includes(lower));
      }
      return PROP_LIBRARY[activePropCategory] || [];
  };

  return (
    <div className="h-screen supports-[height:100dvh]:h-[100dvh] w-full flex bg-[#09090b] overflow-hidden" ref={containerRef}>
      
      {/* INTERACTIVE BACKGROUND SPOTLIGHT */}
      <div 
        className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-1000"
        style={{ opacity: isChaosMode ? 0 : 1 }}
      >
          <div 
            className="absolute w-[800px] h-[800px] rounded-full bg-primary/10 blur-[150px] transition-transform duration-100 ease-out"
            style={{ 
                transform: `translate(${mousePos.x - 400}px, ${mousePos.y - 400}px)`,
            }}
          ></div>
          <div 
            className="absolute w-[600px] h-[600px] rounded-full bg-purple-500/5 blur-[120px] transition-transform duration-300 ease-out delay-75"
            style={{ 
                transform: `translate(${mousePos.x - 300}px, ${mousePos.y - 300}px)`,
            }}
          ></div>
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear_gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20"></div>
      </div>

      {/* CHAOS MODE - DATA TERMINAL ANIMATION */}
      {isChaosMode && (
        <div className={`fixed inset-0 z-[100] bg-black overflow-hidden font-mono flex items-center justify-center transition-all duration-300 ${glitchActive ? 'translate-x-1 skew-x-1' : ''}`}>
            <div className="text-primary/80 text-sm md:text-base leading-tight opacity-80 whitespace-nowrap overflow-hidden">
                {terminalLogs.map((log, i) => (
                    <div key={i} className="mb-1">
                        <span className="text-white/50 mr-4">[{new Date().toLocaleTimeString()}]</span>
                        {log}
                    </div>
                ))}
            </div>
        </div>
      )}

      {/* STORY MODE: INTRO ANIMATION */}
      {storyIntroPhase > 0 && (
          <div className="fixed inset-0 z-[100] bg-gradient-to-br from-orange-900 via-pink-900 to-purple-950 flex flex-col items-center justify-center overflow-hidden animate-fade-in">
              <div className="text-center relative z-10">
                  <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter mb-4 animate-bounce">
                      STORY MODE
                  </h1>
                  <p className="text-xl md:text-2xl text-pink-200 font-bold uppercase tracking-[0.5em] animate-pulse">
                      Generating Campaign
                  </p>
              </div>
              {/* Background Particles */}
              <div className="absolute inset-0">
                  {[...Array(20)].map((_, i) => (
                      <div key={i} className="absolute w-2 h-2 bg-white rounded-full opacity-20 animate-pulse" style={{ left: `${Math.random()*100}%`, top: `${Math.random()*100}%`, animationDelay: `${Math.random()*2}s` }}></div>
                  ))}
              </div>
          </div>
      )}

      {/* STORY MODE: GENERATION STATUS */}
      {isStoryGenerating && storyIntroPhase === 0 && (
          <div className="fixed bottom-10 right-10 z-[90] flex flex-col items-end gap-2 animate-fade-in-up">
              <div className="bg-[#121214]/90 backdrop-blur-xl border border-primary/30 rounded-2xl p-4 shadow-2xl flex items-center gap-4 min-w-[300px]">
                  <div className="relative w-10 h-10 flex items-center justify-center">
                      <div className="absolute inset-0 border-2 border-primary/30 rounded-full animate-spin-slow"></div>
                      <div className="absolute inset-1 border-2 border-t-primary border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                      <Sparkles size={16} className="text-primary animate-pulse"/>
                  </div>
                  <div>
                      <h4 className="text-sm font-bold text-white mb-0.5">Creating Story...</h4>
                      <p className="text-xs text-gray-400 font-mono">{storyGenMessage || "Processing..."}</p>
                  </div>
                  <button onClick={handleStop} className="ml-auto p-2 bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-lg transition-colors" title="Cancel">
                      <StopCircle size={16}/>
                  </button>
              </div>
          </div>
      )}

      {showSocialPreview && (
          <SocialPreview image={activeImage} images={storyModeImages} copies={generatedCopies} onClose={() => setShowSocialPreview(false)} />
      )}

      {/* BATCH MODAL */}
      {showBatchModal && (
        <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-[#18181b] border border-white/10 rounded-3xl p-8 max-w-lg w-full relative overflow-hidden">
              <button onClick={() => setShowBatchModal(false)} className="absolute top-4 right-4 p-2 bg-white/5 rounded-full hover:bg-white/10"><X size={20}/></button>
              
              <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-white mb-2">Production Studio</h2>
                  <p className="text-gray-400 text-sm">Generate multiple variations or full campaigns.</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                  <button onClick={() => executeBatch('diverse')} className="p-6 bg-blue-900/20 border border-blue-500/30 hover:border-blue-500 hover:bg-blue-900/40 rounded-2xl flex flex-col items-center gap-3 transition-all group">
                      <Shuffle size={32} className="text-blue-400 group-hover:scale-110 transition-transform"/>
                      <span className="text-sm font-bold text-white">4 Variations</span>
                      <span className="text-[10px] text-blue-200 opacity-60">Diverse angles & lights</span>
                  </button>
                  <button onClick={() => executeBatch('consistent')} className="p-6 bg-green-900/20 border border-green-500/30 hover:border-green-500 hover:bg-green-900/40 rounded-2xl flex flex-col items-center gap-3 transition-all group">
                      <Copy size={32} className="text-green-400 group-hover:scale-110 transition-transform"/>
                      <span className="text-sm font-bold text-white">Consistency</span>
                      <span className="text-[10px] text-green-200 opacity-60">Same setting, new seed</span>
                  </button>
              </div>

              <div className="space-y-3">
                  <button onClick={() => handleChaosLaunch()} className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl text-white font-bold flex items-center justify-center gap-3 hover:scale-[1.02] transition-transform relative overflow-hidden">
                      <div className="absolute inset-0 bg-white/20 animate-pulse-slow"></div>
                      <Dices size={20} /> CHAOS MODE (10 Concepts)
                  </button>
                  
                  <button onClick={() => handleStoryLaunch()} className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 rounded-xl text-white font-bold flex items-center justify-center gap-3 hover:scale-[1.02] transition-transform">
                      <Instagram size={20} /> STORY MODE (Carousel)
                  </button>
              </div>
          </div>
        </div>
      )}

      {/* 1. PROFESSIONAL TOOLBAR */}
      <div className="w-16 h-full bg-[#121214]/80 backdrop-blur-xl border-r border-white/5 flex flex-col items-center py-4 gap-4 shrink-0 shadow-xl z-20 overflow-y-auto custom-scrollbar overscroll-contain">
          {brand.logoData && (
              <div className="mb-2 p-1 bg-white/5 rounded-lg border border-white/10">
                  <img src={brand.logoData} className="w-8 h-8 object-contain" />
              </div>
          )}
          
          <div className="flex flex-col gap-2">
            {[
                { id: 'discover', icon: Compass, label: 'Feed' },
                { id: 'gallery', icon: Heart, label: 'Gallery' },
                { id: 'brain', icon: Brain, label: 'Memory' }, 
                { id: 'strategy', icon: Target, label: 'Strategy' }, // NEW STRATEGY TAB
                { id: 'layout', icon: LayoutDashboard, label: 'Layout' },
                { id: 'themes', icon: Palette, label: 'Style' },
                { id: 'engine', icon: Cpu, label: 'Engine' },
                { id: 'model', icon: User, label: 'Model' },
                { id: 'elements', icon: Layers, label: 'Props' },
                { id: 'text', icon: Type, label: 'Type' },
                { id: 'ref', icon: ImagePlus, label: 'Mimic' },
                { id: 'inpaint', icon: Brush, label: 'Edit' }
            ].map(tab => (
                <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all group relative ${activeTab === tab.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}
                >
                    <tab.icon size={20} />
                    <span className="absolute left-14 bg-black px-2 py-1 rounded text-xs text-white opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 border border-white/10">
                        {tab.label}
                    </span>
                    {tab.id === 'ref' && config.styleReferenceImage && <div className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full border border-[#121214]"></div>}
                    {tab.id === 'elements' && config.elements.length > 0 && <div className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full border border-[#121214]"></div>}
                </button>
            ))}
          </div>

          <div className="w-8 h-[1px] bg-white/10 my-2"></div>
          
          <div className="flex flex-col gap-2">
            <button onClick={() => setActiveTab('spin360')} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all group relative ${activeTab === 'spin360' ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}>
                <Rotate3D size={20} />
            </button>
            <button onClick={() => setActiveTab('motion')} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all group relative ${activeTab === 'motion' ? 'bg-pink-600 text-white shadow-lg shadow-pink-600/20' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}>
                <Film size={20} />
            </button>
            <button onClick={() => setActiveTab('manual')} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all group relative ${activeTab === 'manual' ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}>
                <Code size={20} />
            </button>
            <button onClick={() => setActiveTab('advanced')} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all group relative ${activeTab === 'advanced' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-gray-500 hover:text-white'}`}>
                <Sliders size={20} />
            </button>
          </div>
      </div>

      {/* 2. CONFIG DRAWER */}
      <div className="w-80 h-full bg-[#121214]/80 backdrop-blur-xl border-r border-white/5 flex flex-col overflow-hidden animate-fade-in shadow-xl z-10 shrink-0 relative">
          <div className="p-5 border-b border-white/5 bg-[#18181b]/50">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                 {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Settings
              </h2>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6 min-h-0 overscroll-contain">
              
              {/* DISCOVER TAB */}
              {activeTab === 'discover' && (
                  <div className="space-y-4">
                      <input 
                          type="text" 
                          placeholder="Search inspiration..." 
                          value={discoverSearch}
                          onChange={(e) => setDiscoverSearch(e.target.value)}
                          className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-xs text-white outline-none focus:border-primary/50"
                      />
                      <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                          {['All', 'Food', 'Fashion', 'Tech', 'Luxury'].map(f => (
                              <button 
                                  key={f} 
                                  onClick={() => setDiscoverFilter(f as any)}
                                  className={`px-3 py-1 rounded-full text-[10px] whitespace-nowrap border ${discoverFilter === f ? 'bg-white text-black border-white' : 'bg-transparent text-gray-400 border-white/10'}`}
                              >
                                  {f}
                              </button>
                          ))}
                      </div>
                      <div className="space-y-3">
                          {filteredInspiration.map(item => (
                              <div key={item.id} onClick={() => applyInspiration(item)} className="group cursor-pointer bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl p-3 transition-all">
                                  <div className={`h-24 w-full rounded-lg bg-gradient-to-br ${item.color} mb-3 flex items-center justify-center`}>
                                      <item.icon className="text-white opacity-50 group-hover:scale-110 transition-transform" size={32}/>
                                  </div>
                                  <h4 className="font-bold text-xs text-white mb-1">{item.title}</h4>
                                  <p className="text-[10px] text-gray-400 line-clamp-2">{item.promptSnippet}</p>
                              </div>
                          ))}
                      </div>
                  </div>
              )}

              {/* STRATEGY TAB (NEW) */}
              {activeTab === 'strategy' && (
                  <div className="space-y-6">
                      <div className="space-y-4">
                          <label className="text-xs font-bold text-gray-400 block">Marketing Goal</label>
                          <select 
                              className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-xs text-white outline-none focus:border-primary/50"
                              value={config.marketingType}
                              onChange={(e) => setConfig(prev => ({...prev, marketingType: e.target.value as any}))}
                          >
                              {MARKETING_TYPES.map(type => (
                                  <option key={type} value={type}>{type}</option>
                              ))}
                          </select>
                      </div>

                      <div className="space-y-4">
                          <label className="text-xs font-bold text-gray-400 block">Environment Description</label>
                          <textarea 
                              className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-xs text-white h-24 outline-none focus:border-primary/50"
                              value={config.backgroundDescription}
                              onChange={(e) => setConfig(prev => ({...prev, backgroundDescription: e.target.value}))}
                          />
                      </div>

                      <div className="space-y-4">
                          <label className="text-xs font-bold text-gray-400 block">Mood</label>
                          <select 
                              className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-xs text-white outline-none focus:border-primary/50"
                              value={config.mood}
                              onChange={(e) => setConfig(prev => ({...prev, mood: e.target.value as any}))}
                          >
                              {['Natural Sunlight', 'Studio Bright', 'Moody/Dark', 'Golden Hour', 'Neon Glow', 'Soft Pastel', 'Cinematic Teal/Orange'].map(m => (
                                  <option key={m} value={m}>{m}</option>
                              ))}
                          </select>
                      </div>
                  </div>
              )}

              {/* GALLERY TAB */}
              {activeTab === 'gallery' && (
                  <div className="grid grid-cols-2 gap-2">
                      {gallery.length === 0 ? (
                          <div className="col-span-2 text-center py-10 text-gray-500 text-xs">No images saved yet.</div>
                      ) : (
                          gallery.map(img => (
                              <button key={img.timestamp} onClick={() => setActiveImage(img)} className="aspect-square rounded-lg overflow-hidden border border-white/10 relative group">
                                  <img src={img.url} className="w-full h-full object-cover"/>
                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                      <span className="text-[10px] font-bold text-white">Load</span>
                                  </div>
                              </button>
                          ))
                      )}
                  </div>
              )}

              {/* BRAIN TAB */}
              {activeTab === 'brain' && (
                  <div className="space-y-6">
                      <div className="p-4 bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border border-indigo-500/30 rounded-xl">
                          <h3 className="text-xs font-bold text-indigo-300 flex items-center gap-2 mb-2"><BrainCircuit size={14}/> AI Memory</h3>
                          <p className="text-[10px] text-gray-400">The AI learns from your feedback to improve future generations.</p>
                      </div>
                      
                      <div>
                          <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">Learned Mistakes</h4>
                          {knowledge?.mistakes.length === 0 ? (
                              <p className="text-[10px] text-gray-600 italic">No mistakes reported yet.</p>
                          ) : (
                              <div className="space-y-2">
                                  {knowledge?.mistakes.map((m, i) => (
                                      <div key={i} className="flex items-start justify-between p-2 bg-red-900/10 border border-red-500/20 rounded-lg">
                                          <p className="text-[10px] text-red-200">{m}</p>
                                          <button onClick={() => handleDeleteMistake(m)} className="text-red-400 hover:text-red-300"><X size={12}/></button>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                      <button onClick={handleResetBrain} className="w-full py-2 border border-white/10 hover:bg-white/5 text-gray-400 text-xs rounded-lg flex items-center justify-center gap-2">
                          <Trash2 size={12}/> Reset Memory
                      </button>
                  </div>
              )}

              {/* LAYOUT TAB */}
              {activeTab === 'layout' && (
                  <div className="space-y-6">
                      <div className="space-y-2">
                          <label className="text-xs font-bold text-primary uppercase flex items-center gap-2">
                              <PenLine size={14}/> AI Architect
                          </label>
                          <textarea 
                              className="w-full bg-black/30 border border-primary/30 rounded-xl p-3 text-xs text-white h-20 outline-none focus:border-primary/60 placeholder-gray-600"
                              placeholder="Describe layout: 'Product floating on left, big text on right, autumn leaves falling...'"
                              value={customLayoutPrompt}
                              onChange={(e) => setCustomLayoutPrompt(e.target.value)}
                              onBlur={handleCustomLayoutApply}
                          />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                          {LAYOUTS.map(l => (
                              <button key={l.id} onClick={() => setConfig(prev => ({...prev, layoutMode: l.id}))} className={`p-3 rounded-xl border text-left transition-all ${config.layoutMode === l.id ? 'bg-primary/20 border-primary text-white' : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10'}`}>
                                  <l.icon size={20} className="mb-2"/>
                                  <div className="text-[10px] font-bold">{l.label}</div>
                              </button>
                          ))}
                      </div>
                  </div>
              )}

              {/* THEMES TAB */}
              {activeTab === 'themes' && (
                  <div className="space-y-4">
                      {THEMES.map(t => (
                          <button key={t.id} onClick={() => setConfig(prev => ({...prev, theme: t.id}))} className={`w-full p-3 rounded-xl border flex items-center gap-3 transition-all ${config.theme === t.id ? 'bg-white/10 border-white text-white' : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'}`}>
                              <div className={`w-4 h-4 rounded-full ${t.color}`}></div>
                              <span className="text-xs font-bold">{t.label}</span>
                              {config.theme === t.id && <CheckCircle2 size={14} className="ml-auto text-primary"/>}
                          </button>
                      ))}
                  </div>
              )}
              
              {/* ENGINE TAB */}
              {activeTab === 'engine' && (
                  <div className="space-y-3">
                      {ENGINES.map(e => (
                          <button key={e.id} onClick={() => setConfig(prev => ({...prev, renderEngine: e.id}))} className={`w-full p-3 rounded-xl border text-left transition-all ${config.renderEngine === e.id ? 'bg-indigo-900/40 border-indigo-500 text-white' : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'}`}>
                              <div className="flex items-center gap-2 mb-1"><e.icon size={16}/><span className="text-xs font-bold">{e.id}</span></div>
                              <p className="text-[10px] opacity-70">{e.description}</p>
                          </button>
                      ))}
                  </div>
              )}

              {/* MODEL TAB */}
              {activeTab === 'model' && (
                  <ModelSelector 
                      attributes={config.modelAttributes || { ethnicity: 'Indian', gender: 'Female', age: 'Young Adult', bodyType: 'Slim', hairStyle: 'Long & Flowing', hairColor: 'Black', styling: 'Traditional' }}
                      faceReferenceImage={config.faceReferenceImage}
                      onChange={(attrs) => setConfig(prev => ({...prev, presentation: 'On Model', modelAttributes: attrs}))}
                      onFaceUpload={(img) => setConfig(prev => ({...prev, faceReferenceImage: img}))}
                  />
              )}

              {/* ELEMENTS/PROPS TAB */}
              {activeTab === 'elements' && (
                  <div className="space-y-4">
                      <select className="w-full bg-black/30 border border-white/10 rounded-lg p-2 text-xs text-white" value={activePropCategory} onChange={e => setActivePropCategory(e.target.value)}>
                          {Object.keys(PROP_LIBRARY).map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <input className="w-full bg-black/30 border border-white/10 rounded-lg p-2 text-xs text-white" placeholder="Search props..." value={propSearch} onChange={e => setPropSearch(e.target.value)}/>
                      <div className="flex flex-wrap gap-2">
                          {getFilteredProps()?.map(prop => (
                              <button key={prop} onClick={() => toggleProp(prop)} className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all ${config.elements.includes(prop) ? 'bg-blue-600 border-blue-500 text-white' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}>
                                  {prop}
                              </button>
                          ))}
                      </div>
                  </div>
              )}

              {/* TEXT TAB */}
              {activeTab === 'text' && (
                  <div className="space-y-4">
                      <div className="p-4 bg-white/5 rounded-xl text-center">
                          <p className="text-gray-400 text-xs">Text overlay is handled directly by the AI generation engine based on your selected Marketing Strategy.</p>
                      </div>
                      
                      <div className="space-y-2">
                          <label className="text-xs font-bold text-gray-400">Headline Text</label>
                          <input className="w-full bg-black/30 border border-white/10 rounded-lg p-2 text-xs text-white" placeholder="Headline" value={config.textOverlay.headline} onChange={e => setConfig(prev => ({...prev, textOverlay: {...prev.textOverlay, headline: e.target.value}}))}/>
                      </div>
                      
                      <div className="space-y-2">
                          <label className="text-xs font-bold text-gray-400">Subheading Text</label>
                          <input className="w-full bg-black/30 border border-white/10 rounded-lg p-2 text-xs text-white" placeholder="Subheading" value={config.textOverlay.subheading} onChange={e => setConfig(prev => ({...prev, textOverlay: {...prev.textOverlay, subheading: e.target.value}}))}/>
                      </div>

                      <button onClick={handleRefreshText} disabled={isRefreshingText} className="w-full py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-gray-400 flex items-center justify-center gap-2">{isRefreshingText ? <Loader2 size={12} className="animate-spin"/> : <RefreshCw size={12}/>} AI Rewrite Copy</button>
                  </div>
              )}

              {/* REFERENCE TAB */}
              {activeTab === 'ref' && (
                  <div className="space-y-4">
                      {config.styleReferenceImage && (
                          <div className="p-3 bg-green-900/30 border border-green-500/30 rounded-xl text-center animate-fade-in">
                              <span className="text-green-400 font-bold text-xs flex items-center justify-center gap-2">
                                  <Repeat size={14}/> RECREATE SAME MODE ACTIVE
                              </span>
                              <p className="text-[10px] text-gray-400 mt-1">
                                  AI will strictly copy this image's layout and lighting.
                              </p>
                          </div>
                      )}

                      <div onClick={() => refInputRef.current?.click()} className={`w-full h-32 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all hover:scale-[1.02] ${config.styleReferenceImage ? 'border-green-500/50 bg-green-900/10' : 'border-white/10 text-gray-500 hover:border-primary/50 hover:text-white'}`}>
                          <ImagePlus size={24} className={config.styleReferenceImage ? "text-green-400 mb-2" : "mb-2"}/>
                          <span className="text-xs font-bold">{config.styleReferenceImage ? "Change Reference" : "Upload Style Reference"}</span>
                          <input type="file" ref={refInputRef} className="hidden" accept="image/*" onChange={handleRefImageUpload}/>
                      </div>
                      
                      {config.styleReferenceImage && (
                          <div className="relative group">
                              <img src={config.styleReferenceImage} className="w-full rounded-xl border border-white/10"/>
                              <button onClick={() => setConfig(prev => ({...prev, styleReferenceImage: undefined}))} className="absolute top-2 right-2 bg-black/60 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"><X size={14}/></button>
                          </div>
                      )}
                  </div>
              )}

              {/* INPAINT TAB */}
              {activeTab === 'inpaint' && (
                  <div className="space-y-6">
                      <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
                          <button 
                              onClick={() => setInpaintTool('brush')}
                              className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${inpaintTool === 'brush' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                          >
                              <Wand2 size={14}/> Gen Edit
                          </button>
                          <button 
                              onClick={() => setInpaintTool('eraser')}
                              className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${inpaintTool === 'eraser' ? 'bg-red-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                          >
                              <Eraser size={14}/> Eraser
                          </button>
                      </div>
                      
                      <div className="space-y-2">
                          <label className="text-xs font-bold text-gray-400">Brush Size</label>
                          <input 
                              type="range" min="5" max="100" 
                              value={brushSize} onChange={(e) => setBrushSize(parseInt(e.target.value))}
                              className="w-full accent-white"
                          />
                      </div>
                      <button onClick={clearMask} className="w-full py-2 border border-white/10 hover:bg-white/5 rounded-lg text-xs text-gray-400 flex items-center justify-center gap-2">
                          <Eraser size={14}/> Clear Mask
                      </button>

                      {inpaintTool === 'brush' ? (
                          <div className="space-y-2">
                              <label className="text-xs font-bold text-gray-400">Edit Prompt</label>
                              <textarea 
                                  className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-xs text-white h-24 outline-none focus:border-yellow-500"
                                  placeholder="e.g. Change the background to a beach..."
                                  value={editPrompt}
                                  onChange={(e) => setEditPrompt(e.target.value)}
                              />
                          </div>
                      ) : (
                          <div className="p-4 bg-red-900/20 border border-red-500/30 rounded-xl text-center">
                              <p className="text-red-200 text-xs font-bold mb-1">Eraser Mode Active</p>
                              <p className="text-red-400/70 text-[10px]">Paint over an object to remove it completely.</p>
                          </div>
                      )}

                      <button 
                          onClick={handleInpaintGenerate}
                          disabled={(inpaintTool === 'brush' && !editPrompt) || isGenerating}
                          className={`w-full py-3 font-bold rounded-xl text-xs flex items-center justify-center gap-2 disabled:opacity-50 ${inpaintTool === 'eraser' ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-yellow-600 hover:bg-yellow-500 text-white'}`}
                      >
                          {isGenerating ? <Loader2 size={14} className="animate-spin"/> : (inpaintTool === 'eraser' ? <Eraser size={14}/> : <Wand2 size={14}/>)} 
                          {inpaintTool === 'eraser' ? "Remove Object" : "Generate Edit"}
                      </button>
                  </div>
              )}

              {/* 360 SPIN TAB */}
              {activeTab === 'spin360' && (
                  <div className="space-y-6">
                      <div className="p-4 bg-cyan-900/20 border border-cyan-500/30 rounded-xl">
                          <h3 className="text-xs font-bold text-cyan-300 flex items-center gap-2 mb-2"><Rotate3D size={14}/> 360° Studio</h3>
                          <p className="text-[10px] text-gray-400">Upload 3 angles (Front, Side, Back) to generate a seamless rotating video.</p>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2">
                          {['front', 'side', 'back'].map((side) => (
                              <label key={side} className={`aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all ${
                                  // @ts-ignore
                                  spinImages[side] ? 'border-cyan-500/50' : 'border-white/10'
                              }`}>
                                  {/* @ts-ignore */}
                                  {spinImages[side] ? (
                                      // @ts-ignore
                                      <img src={spinImages[side]} className="w-full h-full object-cover rounded-lg"/>
                                  ) : (
                                      <>
                                          <UploadCloud size={16} className="text-gray-500 mb-1"/>
                                          <span className="text-[8px] font-bold text-gray-500 uppercase">{side}</span>
                                      </>
                                  )}
                                  {/* @ts-ignore */}
                                  <input type="file" className="hidden" accept="image/*" onChange={handleSpinImageUpload(side)}/>
                              </label>
                          ))}
                      </div>

                      <button onClick={handleGenerateSpin} disabled={isGeneratingVideo} className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 disabled:opacity-50">
                          {isGeneratingVideo ? <Loader2 size={16} className="animate-spin"/> : <Video size={16}/>}
                          Generate 360° Video
                      </button>

                      {generatedSpinVideo && (
                          <div className="mt-4">
                              <video src={generatedSpinVideo} controls className="w-full rounded-xl border border-white/10" autoPlay loop/>
                              <a href={generatedSpinVideo} download className="block w-full text-center mt-2 text-xs text-cyan-400 hover:text-cyan-300">Download Video</a>
                          </div>
                      )}
                  </div>
              )}

              {/* MOTION TAB */}
              {activeTab === 'motion' && (
                  <div className="space-y-6">
                      <div className="p-4 bg-pink-900/20 border border-pink-500/30 rounded-xl">
                          <h3 className="text-xs font-bold text-pink-300 flex items-center gap-2 mb-2"><Film size={14}/> Cinematic Motion</h3>
                          <p className="text-[10px] text-gray-400">Turn your static image into a high-quality cinematic video.</p>
                      </div>

                      <div className="space-y-2">
                          <label className="text-xs font-bold text-gray-400">Motion Prompt</label>
                          <textarea 
                              className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-xs text-white h-20 outline-none focus:border-pink-500"
                              placeholder="e.g. Slow zoom in, floating particles, smoke effect..."
                              value={videoPrompt}
                              onChange={(e) => setVideoPrompt(e.target.value)}
                          />
                      </div>

                      <button onClick={() => handleVideoGenerate()} disabled={isGeneratingVideo || !activeImage} className="w-full py-3 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 disabled:opacity-50">
                          {isGeneratingVideo ? <Loader2 size={16} className="animate-spin"/> : <PlayCircle size={16}/>}
                          Generate Video
                      </button>

                      {activeVideo && (
                          <div className="mt-4">
                              <video src={activeVideo.url} controls className="w-full rounded-xl border border-white/10" autoPlay loop/>
                              <a href={activeVideo.url} download className="block w-full text-center mt-2 text-xs text-pink-400 hover:text-pink-300">Download Video</a>
                          </div>
                      )}
                  </div>
              )}

              {/* MANUAL TAB */}
              {activeTab === 'manual' && (
                  <div className="space-y-6">
                      <div className="p-4 bg-amber-900/20 border border-amber-500/30 rounded-xl">
                          <h3 className="text-xs font-bold text-amber-300 flex items-center gap-2 mb-2"><Code size={14}/> Pro Mode</h3>
                          <p className="text-[10px] text-gray-400">Full control over the prompt. Overrides other settings.</p>
                      </div>

                      <div className="space-y-2">
                          <label className="text-xs font-bold text-gray-400">Raw Prompt</label>
                          <textarea 
                              className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-xs text-white h-32 outline-none focus:border-amber-500 font-mono"
                              value={rawPrompt}
                              onChange={(e) => setRawPrompt(e.target.value)}
                              placeholder="Enter detailed prompt..."
                          />
                      </div>

                      <button onClick={handleMagicFix} disabled={magicFixLoading || !rawPrompt} className="w-full py-2 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold rounded-lg flex items-center justify-center gap-2">
                          {magicFixLoading ? <Loader2 size={12} className="animate-spin"/> : <Sparkles size={12}/>} 
                          AI Enhance Prompt
                      </button>
                  </div>
              )}

              {/* ADVANCED TAB */}
              {activeTab === 'advanced' && (
                  <div className="space-y-6">
                      <div className="p-4 bg-indigo-900/20 border border-indigo-500/30 rounded-xl">
                          <h3 className="text-xs font-bold text-indigo-300 flex items-center gap-2 mb-2"><Sliders size={14}/> Camera Gear</h3>
                          <p className="text-[10px] text-gray-400">Configure virtual camera settings.</p>
                      </div>

                      <div className="space-y-4">
                          <div>
                              <label className="text-xs font-bold text-gray-400 block mb-2">Lens Type</label>
                              <div className="grid grid-cols-2 gap-2">
                                  {['Wide Angle (24mm)', 'Standard (50mm)', 'Portrait (85mm)', 'Macro Close-Up'].map(lens => (
                                      <button 
                                          key={lens}
                                          onClick={() => setConfig(prev => ({...prev, camera: {...prev.camera, lens: lens as any}}))}
                                          className={`p-2 rounded-lg text-[10px] border transition-all ${config.camera.lens === lens ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-gray-400'}`}
                                      >
                                          {lens}
                                      </button>
                                  ))}
                              </div>
                          </div>

                          <div>
                              <label className="text-xs font-bold text-gray-400 block mb-2">Aperture (Depth of Field)</label>
                              <div className="grid grid-cols-2 gap-2">
                                  {['f/1.8 (Blurry Background)', 'f/8 (Sharp Everywhere)'].map(ap => (
                                      <button 
                                          key={ap}
                                          onClick={() => setConfig(prev => ({...prev, camera: {...prev.camera, aperture: ap as any}}))}
                                          className={`p-2 rounded-lg text-[10px] border transition-all ${config.camera.aperture === ap ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-gray-400'}`}
                                      >
                                          {ap}
                                      </button>
                                  ))}
                              </div>
                          </div>
                          
                          <div>
                              <label className="text-xs font-bold text-gray-400 block mb-2">Creativity Temperature</label>
                              <div className="flex bg-black/30 p-1 rounded-lg">
                                  {['Strict', 'Balanced', 'Wild'].map(level => (
                                      <button 
                                          key={level}
                                          onClick={() => setConfig(prev => ({...prev, creativityLevel: level as any}))}
                                          className={`flex-1 py-2 text-[10px] font-bold rounded-md transition-all ${config.creativityLevel === level ? 'bg-indigo-600 text-white shadow' : 'text-gray-500 hover:text-white'}`}
                                      >
                                          {level}
                                      </button>
                                  ))}
                              </div>
                          </div>
                      </div>
                  </div>
              )}
              
          </div>
          
           {/* Generate Button Area */}
           {activeTab !== 'inpaint' && (
              <div className="p-5 border-t border-white/5 bg-[#18181b]/50 flex gap-2 z-20 shrink-0">
                  <button
                      onClick={() => isMassGenerating ? executeMassGeneration() : handleGenerate()}
                      disabled={isGenerating && !isMassGenerating}
                      className={`flex-1 py-4 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed ${isMassGenerating ? 'bg-red-900/50 border border-red-500/50 hover:bg-red-900/70' : 'bg-primary hover:bg-primaryHover shadow-primary/20'}`}
                  >
                      {isGenerating ? (
                          <>
                              <Loader2 size={20} className="animate-spin" />
                              <span className="animate-pulse">Rendering...</span>
                          </>
                      ) : isMassGenerating ? (
                          <div className="flex flex-col items-center leading-none">
                              <div className="flex items-center gap-2 text-red-100">
                                <X size={18} className="text-red-300"/> Stop Mass Gen
                              </div>
                          </div>
                      ) : (
                          <>
                              <Wand2 size={20} />
                              <span>Generate</span>
                          </>
                      )}
                  </button>

                  <button
                      onClick={() => setShowBatchModal(true)}
                      disabled={isGenerating || isMassGenerating}
                      className="w-16 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:text-white transition-colors"
                      title="Batch Mode (4 Variations)"
                  >
                      <Grid size={18} className="mb-1" />
                      <span className="text-[9px] font-bold">BATCH</span>
                  </button>
              </div>
           )}
      </div>

      {/* MAIN CANVAS - content omitted as it is largely unchanged, just ensuring context wrapping */}
      <div className="flex-1 flex flex-col relative bg-transparent min-w-0 overflow-hidden z-10">
          <div className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-[#0c0c0e]/80 backdrop-blur-md shrink-0">
              <div className="flex items-center gap-4 min-w-0">
                   <button onClick={onBack} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors border border-white/5 flex items-center gap-2">
                       <Home size={16} /> <span className="text-xs font-bold hidden md:inline">Back</span>
                   </button>
                   <button onClick={onRestart} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors border border-white/5 flex items-center gap-2">
                       <NewProduct size={16} /> <span className="text-xs font-bold hidden md:inline">New Product</span>
                   </button>
                   <span className="px-2 py-0.5 rounded text-[10px] bg-white/5 text-gray-400 border border-white/5 whitespace-nowrap">{config.aspectRatio}</span>
              </div>
              <div className="flex items-center gap-2">
                   <button 
                       onClick={handleEnhance} 
                       disabled={!activeImage || isUpscaling}
                       className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold rounded-lg flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all border border-indigo-400/20"
                   >
                       {isUpscaling ? <Loader2 size={12} className="animate-spin"/> : <Hammer size={12}/>}
                       AI Refine (HD)
                   </button>

                   <button onClick={() => setIsCanvasFit(!isCanvasFit)} className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg border border-transparent hover:border-white/10 transition-all" title={isCanvasFit ? "Fill View" : "Fit View"}>
                        {isCanvasFit ? <Maximize size={20} /> : <Minimize size={20} />}
                   </button>

                   <button onClick={handleSaveToGallery} disabled={!activeImage} className="p-2 text-gray-400 hover:text-pink-500 hover:bg-pink-500/10 rounded-lg border border-transparent hover:border-pink-500/30 transition-all"><Heart size={20} /></button>
                   <button onClick={() => executeDownload(false)} className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg border border-transparent hover:border-white/10 transition-all"><Download size={20} /></button>
                   <button onClick={handleCampaignLaunch} className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg border border-transparent hover:border-white/10 transition-all"><Share2 size={20} /></button>
              </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-hidden relative" onClick={handleCanvasClick}>
              {activeImage ? (
                  <div className={`relative shadow-2xl transition-all duration-500 group ${isCanvasFit ? 'h-full w-auto' : 'w-full h-auto'}`} style={{ aspectRatio: activeImage.config.aspectRatio.replace(':','/') }}>
                       <img 
                            ref={imageRef}
                            src={activeImage.url} 
                            onLoad={handleImageLoad}
                            className="w-full h-full object-contain pointer-events-none" 
                       />
                       
                       {activeTab === 'inpaint' && (
                           <canvas 
                               ref={maskCanvasRef}
                               onMouseDown={startDrawing}
                               onMouseMove={draw}
                               onMouseUp={stopDrawing}
                               onMouseLeave={stopDrawing}
                               className="absolute inset-0 w-full h-full cursor-crosshair z-30 opacity-60"
                           />
                       )}

                       {/* TEXT OVERLAY REMOVED - NOW HANDLED BY GENERATION PROMPT */}

                       {isMistakeMode && mistakePoint && (
                           <div className="absolute w-6 h-6 bg-red-500 rounded-full border-2 border-white animate-pulse shadow-lg flex items-center justify-center z-50" style={{ left: `${mistakePoint.x}%`, top: `${mistakePoint.y}%`, transform: 'translate(-50%, -50%)' }}>
                               <AlertTriangle size={14} className="text-white"/>
                           </div>
                       )}
                  </div>
              ) : (
                  <div className="text-center opacity-30">
                      <ImageIcon size={64} className="mx-auto mb-4" />
                      <p>Ready to create.</p>
                  </div>
              )}

              {isMistakeMode && mistakePoint && (
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 bg-black/90 backdrop-blur-md border border-red-500/50 rounded-xl p-4 shadow-2xl z-50 animate-fade-in-up">
                      <h4 className="text-red-400 font-bold text-sm mb-2 flex items-center gap-2"><AlertTriangle size={14}/> Report Defect</h4>
                      <input 
                          autoFocus
                          className="w-full bg-white/10 border border-white/10 rounded-lg p-2 text-xs text-white mb-3 outline-none focus:border-red-500"
                          placeholder="e.g. Logo is distorted, Text is misspelled"
                          value={mistakeInput}
                          onChange={(e) => setMistakeInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && submitMistake()}
                      />
                      <div className="flex gap-2">
                          <button onClick={() => { setIsMistakeMode(false); setMistakePoint(null); }} className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-[10px]">Cancel</button>
                          <button onClick={submitMistake} className="flex-1 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-[10px] font-bold">Teach AI</button>
                      </div>
                  </div>
              )}

              {activeImage && !isMistakeMode && activeTab !== 'inpaint' && (
                  <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 w-full max-w-xl animate-fade-in-up z-40 flex gap-2 items-center">
                      <div className="bg-[#121214]/90 backdrop-blur-md border border-white/20 rounded-full p-2 pl-4 flex items-center shadow-2xl ring-1 ring-black/50 flex-1">
                          <Sparkles size={16} className="text-primary mr-2" />
                          <input 
                              type="text" 
                              value={chatInput}
                              onChange={(e) => setChatInput(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && handleGenerate(chatInput)}
                              placeholder="Refine this image..." 
                              className="bg-transparent border-none outline-none text-white text-sm flex-1 placeholder-gray-500"
                              disabled={isGenerating}
                          />
                          <button 
                              onClick={() => handleGenerate(chatInput)}
                              disabled={!chatInput || isGenerating}
                              className="w-8 h-8 rounded-full bg-primary hover:bg-primaryHover text-white flex items-center justify-center transition-all disabled:opacity-50"
                          >
                              {isGenerating ? <Loader2 size={14} className="animate-spin"/> : <Send size={14} />}
                          </button>
                      </div>

                      <button 
                          onClick={() => { setIsMistakeMode(true); setMistakePoint(null); }}
                          className="w-10 h-10 rounded-full bg-[#121214]/90 backdrop-blur-md border border-red-500/30 text-red-400 hover:bg-red-500/20 flex items-center justify-center shadow-lg transition-colors"
                          title="Report Mistake (Teach AI)"
                      >
                          <AlertTriangle size={18} />
                      </button>
                  </div>
              )}
          </div>

          <div className="h-24 border-t border-white/5 bg-[#0c0c0e]/80 backdrop-blur-md flex items-center px-6 gap-4 overflow-x-auto custom-scrollbar shrink-0 overscroll-contain snap-x">
              {history.map((img) => (
                  <button 
                      key={img.timestamp}
                      onClick={() => setActiveImage(img)}
                      className={`relative w-16 h-16 shrink-0 snap-center rounded-lg overflow-hidden border transition-all duration-300 ${activeImage?.timestamp === img.timestamp ? 'border-primary ring-4 ring-primary/20 scale-105 z-10' : 'border-white/10 opacity-60 hover:opacity-100 hover:border-white/30'}`}
                  >
                      <img src={img.url} className="w-full h-full object-cover pointer-events-none" />
                      {img.config._batchId && (
                           <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-pink-500 shadow-sm border border-black/20"></div>
                      )}
                  </button>
              ))}
              <div className="w-6 shrink-0"></div>
          </div>
      </div>
    </div>
  );
};

export default StepStudio;