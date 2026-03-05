import React, { useState, useEffect } from 'react';
import { Product, BrandProfile, AspectRatio, CreativeConfig, QuestionnaireAnswers, LayoutMode, MarketingContentType, ModelAttributes } from '../types';
import { ArrowRight, Check, Sparkles, Layout, Sprout, Image, Layers, Share2, User, Box, Droplets, Move, UtensilsCrossed, HeartHandshake, Leaf, PackagePlus, Grid, ArrowLeft, Shirt, SplitSquareHorizontal, ZoomIn, Users, FlipHorizontal, Hexagon, Zap, Mountain, Sun, Moon, Cloud, CheckSquare, Megaphone, Star, Hand, ShieldCheck, Columns, PlayCircle, Crown, Sunset, Umbrella, Anchor, Trees, Home, Building, Coffee, Gift, CalendarHeart, Flame, UserCheck, Smile, Globe } from 'lucide-react';

interface Props {
  product: Product;
  brand: BrandProfile;
  productImages: string[]; 
  onComplete: (config: CreativeConfig) => void;
  onBack: () => void;
}

type StepType = 'marketing_type' | 'design_mode' | 'model_details' | 'composition' | 'vibe' | 'background' | 'platform';

const StepWizard: React.FC<Props> = ({ product, brand, productImages, onComplete, onBack }) => {
  const [currentStep, setCurrentStep] = useState<StepType>('marketing_type');
  
  const [answers, setAnswers] = useState<QuestionnaireAnswers & { model_gender?: string; model_ethnicity?: string }>({
    marketing_type: [],
    design_mode: [],
    presentation: [],
    composition: [],
    vibe: [],
    background: [],
    info: [],
    platform: [],
    model_gender: 'Female',
    model_ethnicity: 'Indian'
  });

  // Dynamic Logic Checks
  const isFashion = product.analysis?.identity?.category?.toLowerCase().includes('cloth') || 
                    product.analysis?.identity?.category?.toLowerCase().includes('fashion');
  const isFood = product.analysis?.identity?.category?.toLowerCase().includes('food') || 
                 product.analysis?.identity?.category?.toLowerCase().includes('beverage');

  // Check if current choices require a human model
  const needsModel = () => {
      const mode = Array.isArray(answers.design_mode) ? answers.design_mode[0] : answers.design_mode;
      const type = Array.isArray(answers.marketing_type) ? answers.marketing_type[0] : answers.marketing_type;
      
      return (
          mode?.includes('Model') || 
          mode?.includes('Lifestyle') || 
          type?.includes('Lifestyle') ||
          mode?.includes('Hand') ||
          mode?.includes('Street')
      );
  };

  // --- EXPANDED QUESTIONS ---
  const questions = {
    marketing_type: {
        step: 1,
        title: "Content Strategy",
        question: "What type of marketing content do you need?",
        icon: Megaphone,
        multiSelect: false,
        options: [
            { id: 'viral', label: "Viral Social Post", desc: "Trendy, bold headline, eye-catching colors.", value: "Viral Social Post", icon: Zap },
            { id: 'promo', label: "Promotional Offer", desc: "Sales focus, discount badge style, urgent vibe.", value: "Promotional Offer", icon: Sparkles },
            { id: 'info', label: "Product Infographic", desc: "Educational, icons, key benefits explained.", value: "Product Infographic", icon: CheckSquare },
            { id: 'story', label: "Instagram Story", desc: "Vertical layout, authentic lifestyle feel.", value: "Instagram Story", icon: Image },
            { id: 'review', label: "Testimonial Style", desc: "Trust-building, space for customer quote.", value: "Testimonial Style", icon: Star },
            { id: 'lifestyle', label: "Lifestyle Integration", desc: "Product in real-world use.", value: "Lifestyle Integration", icon: HeartHandshake },
            { id: 'editorial', label: "Luxury Editorial", desc: "High-fashion, artistic, premium magazine look.", value: "Luxury Editorial", icon: Crown },
            { id: 'compare', label: "Comparison Split", desc: "Before/After or Us vs Them concept.", value: "Comparison Split", icon: Columns },
            { id: 'video', label: "Meme / Fun", desc: "Relatable, humorous, engaging.", value: "Meme / Fun", icon: PlayCircle },
            { id: 'studio', label: "Clean Studio", desc: "Classic e-commerce white/neutral background.", value: "Standard", icon: Box },
        ]
    },
    design_mode: {
      step: 2,
      title: "Visual Layout",
      question: "How should we arrange the scene?",
      icon: Layout,
      multiSelect: false, 
      options: isFashion ? [
        { id: 'fashion_model', label: "On Model (Hero)", desc: "Full styling on a model.", value: "Lifestyle Action", icon: User },
        { id: 'fashion_flat', label: "Premium Flat Lay", desc: "Clean arrangement.", value: "Standard", icon: Shirt },
        { id: 'fashion_collage', label: "Detail Collage", desc: "Close-ups of fabric/texture.", value: "Fabric Detail Collage", icon: ZoomIn },
        { id: 'fashion_street', label: "Street Style", desc: "Urban, candid walking shot.", value: "Streetwear Poster", icon: Building },
      ] : [
        { id: 'standard', label: "Standard Hero", desc: "Balanced product focus.", value: "Standard", icon: Box },
        { id: 'ingredients', label: "Ingredient Explosion", desc: "Ingredients floating around.", value: "Ingredient Breakdown", icon: UtensilsCrossed },
        { id: 'action', label: "Action Shot", desc: "Splash, motion, pouring.", value: "Lifestyle Action", icon: Move },
        { id: 'knolling', label: "Knolling (Organized)", desc: "Neat grid of items.", value: "Feature Map", icon: Grid },
        { id: 'close', label: "Macro Detail", desc: "Extreme close-up texture.", value: "Fabric Detail Collage", icon: ZoomIn },
        { id: 'group', label: "Group/Combo", desc: "Multiple products arranged together.", value: "Combo Group Shot", icon: PackagePlus },
      ]
    },
    model_details: {
        step: 3,
        title: "Model Casting",
        question: "Who should be in the photo?",
        icon: Users,
        multiSelect: false, // We handle custom logic for this step
        options: [
            { id: 'female_in', label: "Indian Female", desc: "Young Adult", value: "Female_Indian", icon: User },
            { id: 'male_in', label: "Indian Male", desc: "Young Adult", value: "Male_Indian", icon: UserCheck },
            { id: 'female_gl', label: "Global Female", desc: "International/Mixed", value: "Female_Mixed", icon: Globe },
            { id: 'male_gl', label: "Global Male", desc: "International/Mixed", value: "Male_Mixed", icon: Smile },
            { id: 'couple', label: "Couple", desc: "Two people interacting", value: "Couple_Mixed", icon: HeartHandshake },
            { id: 'hand', label: "Hand Only", desc: "Just holding the product", value: "Hand_Generic", icon: Hand },
        ]
    },
    composition: {
      step: 4,
      title: "Physics & Motion",
      question: "How is the product behaving?",
      icon: Move,
      multiSelect: true,
      options: [
        { id: 'grounded', label: "Grounded", desc: "Sitting naturally on surface.", value: "Grounded on surface" },
        { id: 'levitation', label: "Levitating", desc: "Floating, zero-gravity magic.", value: "Levitating in mid-air" },
        { id: 'splash', label: "Dynamic Splash", desc: "Crashing into water/milk/juice.", value: "Dynamic liquid splash" },
        { id: 'hand', label: "Held by Hand", desc: "Human interaction POV.", value: "Held by hand" },
        { id: 'balance', label: "Precarious Balance", desc: "Stacked on stones or shapes.", value: "Balancing on geometric shapes" },
        { id: 'falling', label: "Falling/Tumbling", desc: "Mid-air motion blur.", value: "Falling through air" },
      ]
    },
    vibe: {
      step: 5,
      title: "Brand Vibe",
      question: "What is the mood?",
      icon: Sprout,
      multiSelect: true,
      options: [
        { id: 'luxury', label: "Dark Luxury", desc: "Gold, shadows, premium.", value: "Moody/Dark" },
        { id: 'organic', label: "Fresh & Natural", desc: "Sunlight, plants, health.", value: "Natural Sunlight" },
        { id: 'pop', label: "Bold Pop Art", desc: "High contrast, vibrant.", value: "Studio Bright" },
        { id: 'neon', label: "Neon Cyber", desc: "Glowing, futuristic.", value: "Neon Glow" },
        { id: 'minimal', label: "Clean Minimal", desc: "Soft, airy, simple.", value: "Soft Pastel" },
        { id: 'warm', label: "Warm & Cozy", desc: "Autumn vibes, comfort.", value: "Golden Hour" },
        { id: 'cinematic', label: "Cinematic Teal", desc: "Movie-grade lighting.", value: "Cinematic Teal/Orange" },
        { id: 'retro', label: "Retro Vintage", desc: "Grainy, nostalgic 90s.", value: "Retro Vintage Look" }, // FIXED: Unique Value
      ]
    },
    background: {
      step: 6,
      title: "Environment",
      question: "Where is this taking place?",
      icon: Image,
      multiSelect: true,
      options: [
        // STANDARD
        { id: 'studio_bg', label: "Solid Studio", desc: "Brand color backdrop.", value: "Solid studio background", icon: Box },
        { id: 'nature', label: "Forest/Nature", desc: "Greenery, moss, trees.", value: "Outdoor nature forest", icon: Trees },
        { id: 'beach', label: "Beach/Ocean", desc: "Sand, waves, blue sky.", value: "Sunny beach seaside", icon: Umbrella },
        { id: 'home', label: "Modern Home", desc: "Kitchen, living room.", value: "Modern home interior", icon: Home },
        { id: 'podium', label: "3D Podium", desc: "Abstract geometric stage.", value: "3D Geometric Podium", icon: Hexagon },
        { id: 'city', label: "Urban City", desc: "Concrete, street lights.", value: "Urban city street", icon: Building },
        { id: 'cafe', label: "Cafe/Table", desc: "Wooden table, coffee shop.", value: "Cozy cafe table", icon: Coffee },
        
        // SEASONAL / FIXED DATES
        { id: 'xmas', label: "Christmas", desc: "Snow, red/gold, pine.", value: "Christmas holiday festive snow", icon: Gift },
        { id: 'newyear', label: "New Year", desc: "Fireworks, gold, party.", value: "New Year Celebration Party", icon: Sparkles },
        { id: 'halloween', label: "Halloween", desc: "Pumpkins, spooky, dark.", value: "Halloween Spooky Pumpkin", icon: Moon },
        { id: 'diwali', label: "Diwali", desc: "Diyas, marigolds, light.", value: "Diwali Festival of Lights", icon: Flame },
        { id: 'summer', label: "Summer Sale", desc: "Bright sun, pool, yellow.", value: "Summer Sale Poolside", icon: Sun },
        { id: 'valentine', label: "Valentine's", desc: "Hearts, pink, romance.", value: "Valentine's Romantic Pink", icon: HeartHandshake },
      ]
    },
    platform: {
      step: 7,
      title: "Format",
      question: "Where are we posting?",
      icon: Share2,
      multiSelect: false,
      options: [
        { id: 'insta_story', label: "Story (9:16)", desc: "Full screen vertical.", value: "Instagram Story" },
        { id: 'insta_post', label: "Post (4:5)", desc: "Portrait feed.", value: "Instagram Post" },
        { id: 'square', label: "Square (1:1)", desc: "Standard feed.", value: "Square" },
        { id: 'website', label: "Landscape (16:9)", desc: "Website banner.", value: "Website Hero" },
      ]
    }
  };

  // Dynamically calculate steps based on whether model details are needed
  const getStepOrder = (): StepType[] => {
      const base: StepType[] = ['marketing_type', 'design_mode'];
      if (needsModel()) {
          base.push('model_details');
      }
      base.push('composition', 'vibe', 'background', 'platform');
      return base;
  };

  const stepOrder = getStepOrder();

  const handleSelect = (value: string) => {
    // Custom handling for Model Details step
    if (currentStep === 'model_details') {
        const [gender, ethnicity] = value.split('_');
        setAnswers(prev => ({
            ...prev,
            model_gender: gender,
            model_ethnicity: ethnicity
        }));
        return;
    }

    const isMulti = questions[currentStep].multiSelect;
    
    setAnswers(prev => {
        const currentVal = prev[currentStep as keyof QuestionnaireAnswers];
        
        if (isMulti) {
            const arrayVal = Array.isArray(currentVal) ? currentVal : (currentVal ? [currentVal] : []);
            // FIX: Ensure clean array management
            if (arrayVal.includes(value)) {
                return { ...prev, [currentStep]: arrayVal.filter(v => v !== value) };
            } else {
                return { ...prev, [currentStep]: [...arrayVal, value] };
            }
        } else {
            return { ...prev, [currentStep]: value };
        }
    });
  };

  const nextStep = () => {
    // Check selection for current step
    let hasSelection = false;
    if (currentStep === 'model_details') {
        hasSelection = !!answers.model_gender;
    } else {
        const currentVal = answers[currentStep as keyof QuestionnaireAnswers];
        hasSelection = Array.isArray(currentVal) ? currentVal.length > 0 : (!!currentVal && currentVal !== "");
    }

    if (!hasSelection) return; 
    
    const order = getStepOrder();
    const idx = order.indexOf(currentStep);
    if (idx < order.length - 1) {
        setCurrentStep(order[idx + 1]);
    } else {
        finishWizard();
    }
  };

  const prevStep = () => {
    const order = getStepOrder();
    const idx = order.indexOf(currentStep);
    if (idx > 0) {
        setCurrentStep(order[idx - 1]);
    } else {
        onBack();
    }
  };

  const finishWizard = () => {
      const getVal = (key: keyof QuestionnaireAnswers): string => {
          const val = answers[key];
          return Array.isArray(val) ? val.join(', ') : (val || "");
      };

      const mType = getVal('marketing_type') as MarketingContentType;
      const dMode = getVal('design_mode');
      
      const platform = getVal('platform');
      let ratio: AspectRatio = '3:4';
      if (mType === 'Instagram Story') ratio = '9:16';
      else if (platform.includes('16:9')) ratio = '16:9';
      else if (platform.includes('9:16')) ratio = '9:16';
      else if (platform.includes('4:5')) ratio = '4:5';
      else if (platform.includes('1:1')) ratio = '1:1';

      let pres: 'Product Focus' | 'On Model' | 'Lifestyle Scene' = 'Product Focus';
      if (dMode.includes('Model') || dMode.includes('Lifestyle Action') || mType === 'Lifestyle Integration' || needsModel()) {
          pres = 'On Model';
      }

      // Construct detailed model attributes from the wizard choice
      const modelAttrs: ModelAttributes = {
          ethnicity: (answers.model_ethnicity as any) || 'Indian',
          gender: (answers.model_gender as any) || 'Female',
          age: 'Young Adult',
          bodyType: 'Slim',
          hairStyle: 'Long & Flowing',
          hairColor: 'Black',
          styling: isFashion ? 'Streetwear' : 'Minimalist',
          skinTexture: 'Natural (Pores)',
          makeupLook: 'No Makeup'
      };

      const config: CreativeConfig = {
          productImage: productImages[0], 
          productImages: productImages, 
          aspectRatio: ratio,
          marketingType: mType, 
          presentation: pres,
          layoutMode: 'Standard',
          modelAttributes: modelAttrs,
          theme: 'Modern Minimal', 
          mood: (getVal('vibe').split(',')[0] || 'Studio Bright') as any, 
          elements: [], 
          backgroundDescription: getVal('background'), 
          customStyleDescription: `A ${mType} style image with ${getVal('composition')} physics.`,
          textOverlay: {
              enabled: false,
              headline: product.name,
              subheading: "Shop Now",
              font: 'Bold Display',
              color: 'White',
              position: 'Center',
              style: 'Bold'
          },
          upscale: true,
          promptMagic: true, 
          creativityLevel: 'Balanced',
          camera: {
              angle: 'Eye-Level',
              lens: 'Standard (50mm)',
              aperture: 'f/1.8 (Blurry Background)'
          },
          questionnaire: answers
      };
      
      onComplete(config);
  };

  const currentQ = (questions as any)[currentStep];
  
  // Selection State Check for UI
  let isCurrentStepSelected = false;
  if (currentStep === 'model_details') {
      isCurrentStepSelected = !!answers.model_gender;
  } else {
      const val = answers[currentStep as keyof QuestionnaireAnswers];
      isCurrentStepSelected = Array.isArray(val) ? val.length > 0 : (!!val && val !== "");
  }

  return (
    <div className="max-w-7xl mx-auto pt-10 pb-24 px-6 animate-fade-in relative min-h-[600px]">
      
      {/* HEADER */}
      <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-500/10 flex items-center justify-center text-primary border border-primary/30 shadow-lg shadow-primary/10">
              <currentQ.icon size={28} />
          </div>
          <div>
              <div className="flex items-center gap-2 text-sm text-gray-400 font-mono mb-1">
                  <span>STEP {stepOrder.indexOf(currentStep) + 1} OF {stepOrder.length}</span>
                  <div className="h-[1px] w-12 bg-gray-700"></div>
                  <span className="text-primary font-bold tracking-widest uppercase">{currentQ.title}</span>
              </div>
              <h2 className="text-4xl font-bold text-white tracking-tight">{currentQ.question}</h2>
          </div>
      </div>

      {/* OPTIONS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {currentQ.options.map((opt: any) => {
              let isSelected = false;
              
              if (currentStep === 'model_details') {
                  // Check composite key for model step
                  const [g, e] = opt.value.split('_');
                  isSelected = answers.model_gender === g && answers.model_ethnicity === e;
              } else {
                  const currentVal = answers[currentStep as keyof QuestionnaireAnswers];
                  isSelected = Array.isArray(currentVal) 
                      ? currentVal.includes(opt.value) 
                      : currentVal === opt.value;
              }

              return (
                  <button 
                      key={opt.id}
                      onClick={() => handleSelect(opt.value)}
                      className={`text-left p-6 rounded-2xl border transition-all duration-300 group relative overflow-hidden flex flex-col h-full ${isSelected ? 'bg-primary/20 border-primary ring-1 ring-primary shadow-lg shadow-primary/10' : 'bg-surface border-white/5 hover:bg-white/10 hover:border-white/20 hover:-translate-y-1'}`}
                  >
                      {isSelected && <div className="absolute inset-0 bg-primary/5 z-0"></div>}
                      
                      <div className="flex justify-between items-start mb-4 relative z-10">
                          {opt.icon ? (
                              <div className={`p-2 rounded-lg transition-colors ${isSelected ? 'bg-primary text-black' : 'bg-white/5 text-gray-400 group-hover:text-white'}`}>
                                  <opt.icon size={24} />
                              </div>
                          ) : (
                              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'border-primary bg-primary text-black scale-110' : 'border-gray-600 group-hover:border-gray-400'}`}>
                                  {isSelected && <Check size={16} strokeWidth={3} />}
                              </div>
                          )}
                          {isSelected && <div className="bg-primary text-black text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"><CheckSquare size={10}/> SELECTED</div>}
                      </div>
                      
                      <h3 className={`font-bold text-lg mb-2 relative z-10 ${isSelected ? 'text-white' : 'text-gray-200'}`}>{opt.label}</h3>
                      <p className={`text-sm relative z-10 leading-relaxed ${isSelected ? 'text-gray-300' : 'text-gray-500 group-hover:text-gray-400'}`}>{opt.desc}</p>
                  </button>
              )
          })}
      </div>

      {/* PROGRESS & NAVIGATION */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-[#09090b]/90 backdrop-blur-md border-t border-white/10 flex justify-between items-center z-50">
          <button 
              onClick={prevStep}
              className="px-6 py-3 text-gray-400 hover:text-white font-medium flex items-center gap-2 transition-colors"
          >
              <ArrowLeft size={16}/> Back
          </button>

          <div className="flex gap-2 absolute left-1/2 transform -translate-x-1/2">
             {stepOrder.map((s, idx) => {
                 const isCompleted = idx < stepOrder.indexOf(currentStep);
                 const isCurrent = idx === stepOrder.indexOf(currentStep);
                 return (
                     <div 
                        key={s} 
                        className={`h-2 rounded-full transition-all duration-500 ${isCurrent ? 'w-12 bg-primary' : isCompleted ? 'w-6 bg-primary/40' : 'w-4 bg-gray-800'}`} 
                     />
                 );
             })}
          </div>

          <button 
              onClick={nextStep} 
              disabled={!isCurrentStepSelected}
              className="px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
              {currentStep === 'platform' ? 'Start Creating' : 'Next Step'} <ArrowRight size={16}/>
          </button>
      </div>
    </div>
  );
};

export default StepWizard;