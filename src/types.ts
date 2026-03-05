export interface BrandProfile {
  name: string;
  website: string;
  description: string;
  logoData?: string; // Base64 data URL
  guidelinesData?: string; // Base64 data URL
  guidelinesName?: string; // File name for display
}

export interface GroundingSource {
  title?: string;
  uri?: string;
}

// --- DEEP ANALYSIS CHECKLIST (A-I) ---
export interface ProductAnalysis {
  identity: {
    category: string;
    subCategory: string;
    isEdible: boolean; // Kept for legacy, interpreted as "Is Consumable"
    texture: string;
    targetConsumer: string;
    isPhysical: boolean; // NEW: Distinguishes between SaaS/Logo and Box/Bottle
  };
  brandResearch: { // NEW: AI Research results
    detectedName: string;
    brandVibe: string; // e.g. "Luxury, Minimalist"
    brandColors: string[]; // e.g. ["#000000", "#D4AF37"]
    socialStyle: string; // e.g. "High-contrast flash photography"
    marketingAngles: string[]; // e.g. ["Sustainability", "Handmade"]
    groundingSources?: GroundingSource[]; // NEW: Citations from Google Search
  };
  // Renamed from 'ingredients' in logic, but keeping interface for compatibility
  // For IT companies, 'primary' = Core Features, 'naturalCues' = UI Style
  ingredients: {
    primary: string[];
    naturalCues: string;
    origin: string; // Forest/Farm or Silicon Valley/Lab
  };
  process: {
    method: string; // Handcrafted/Machine/Coded
    artisanalLevel: string;
  };
  culture: {
    heritageConnection: string;
    tribalRelevance: string;
  };
  visuals: {
    lightingPreference: string;
    textureHarmony: string;
    logoDescription: string; // NEW: Description of logo shape/color
    packageText: string;     // NEW: Exact text visible on product
    dominantColors: string[]; // NEW: Brand colors extracted
  };
  dimensions: {
      size: 'Small/Macro' | 'Medium/Handheld' | 'Large/Furniture' | 'Intangible/Digital';
      isCombo: boolean; // NEW: Is it a group of products?
      productCount: number;
  };
  story: {
    coreMessage: string;
    emotionalResponse: string;
  };
  constraints: {
    whatAvoid: string;
    educationNeeded: boolean;
  };
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  websiteUrl?: string; // NEW
  manualDescription?: string; // NEW
  visualContext?: string; // Legacy string for simple prompts
  analysis?: ProductAnalysis; // New Deep Understanding
}

// --- NEW CREATIVE SUITE INTERFACES ---

export type CreativeTheme = 
  | 'Shabari Signature' | 'Modern Minimal' | 'Eco/Organic' | 'Luxury Gold' 
  | 'Neon Cyber' | 'Rustic Farm' | 'Pastel Dream' | 'Industrial' | 'Vogue Editorial'
  | 'Gourmet Bakery' | 'AI Director Choice'
  // NEW STYLES
  | 'Cyberpunk City' | 'Zen Garden' | 'Pop Art' | 'Vaporwave' | 'Dark Academia' | 'Scandi Clean' | 'Tropical Paradise'
  | 'B2B Professional' | 'Tech Blueprint' | 'Abstract Ethereal' | 'Corporate Glass'; // NEW FOR UNIVERSAL

export type LightingMood = 
  | 'Natural Sunlight' | 'Studio Bright' | 'Moody/Dark' | 'Golden Hour' 
  | 'Neon Glow' | 'Soft Pastel' | 'Cinematic Teal/Orange' | 'Corporate Blue';

export type RenderEngine = 
  | 'Photon Hyper-Real' // Flux-style, imperfections
  | 'Cinematic Grade'   // Midjourney-style, artistic
  | 'E-Commerce Clean'  // Studio standard
  | 'Macro Detail';     // Texture focus

// NEW: MARKETING CONTENT TYPES
export type MarketingContentType = 
  | 'Viral Social Post'    // Bold text, trendy
  | 'Product Infographic'  // Icons, benefits
  | 'Promotional Offer'    // Discount badges, urgent
  | 'Instagram Story'      // Vertical, text space
  | 'Testimonial Style'    // Quote layout
  | 'Lifestyle Integration' // Real usage
  | 'Comparison Split'     // Us vs Them
  | 'Educational Carousel' // Step by step
  | 'Meme / Fun'           // Relatable, humor
  | 'Luxury Editorial'     // High-end magazine
  | 'Brand Identity Showcase' // NEW: For Logos/IT
  | 'Corporate Professional'; // NEW: For B2B

export type LayoutMode = 
  | 'Standard' 
  | 'Editorial Cover'   // Magazine style, depth, text interaction
  | 'Feature Map'       // Clean space for infographics
  | 'Streetwear Poster' // Gritty, collage, dynamic
  | 'Collage Split'     // Vertical strips/slices
  // NEW LAYOUTS
  | 'Typography Depth'  // Text behind product (Sprite style)
  | 'Split Pop Art'     // X-shape or Quadrant colors (Kettle chips style)
  | 'Sketch & Real'     // Illustration background (Nutriva style)
  | 'Miniature World'   // Tiny people (Sunscreen style)
  | 'Educational Poster' // Shabari Style 3-Zone
  // UPGRADE MODES
  | 'Ingredient Breakdown' // Knolling style, exploded ingredients
  | 'Lifestyle Action'     // People eating/using
  | 'Eco-Hero'             // Nature integration
  | 'Seasonal Celebration' // Holidays
  | 'Combo Group Shot'     // For multiple products
  // FASHION SPECIFIC MODES
  | 'Fabric Detail Collage' // NEW: Main shot + 3 macro circles
  | 'Mirror Reflection'     // NEW: Front view + Back reflection
  | 'Dual Model (Front/Back)' // NEW: Two models walking
  // STORYTELLING MODES (NEW)
  | 'How to Use'           // Instructional/Action
  | 'Production Story'     // Ingredients/Raw Materials/Factory
  | 'Benefit Visualization' // Visual Metaphor for speed, strength, etc.
  | 'Before/After Split'    // Split screen comparison
  // CUSTOM
  | (string & {});

// We now treat props as strings to support 100+ items without a giant union type, 
// but we keep the type alias for clarity.
export type SmartProp = string;

export interface TextConfig {
  enabled: boolean;
  headline: string;
  subheading: string;
  font: 'Serif (Elegant)' | 'Sans (Modern)' | 'Handwritten' | 'Bold Display';
  color: 'Brand' | 'Black' | 'White' | 'Gold' | 'Neon Green' | 'Warning Yellow';
  position: 'Top' | 'Bottom' | 'Center' | 'Split' | 'Behind Subject' | 'Floating';
  style?: 'Minimal' | 'Bold' | 'Luxury' | 'Grunge'; 
}

export interface CameraConfig {
    angle: 'Eye-Level' | 'Top-Down (Flat Lay)' | 'Low Angle (Hero)' | 'Dutch Angle' | 'Macro Close-Up';
    lens: 'Standard (50mm)' | 'Wide Angle (24mm)' | 'Portrait (85mm)' | 'Telephoto (200mm)' | 'Fisheye (16mm)';
    aperture: 'f/1.8 (Blurry Background)' | 'f/4 (Balanced)' | 'f/8 (Sharp Everywhere)' | 'f/16 (Deep Focus)';
}

// NEW: Virtual Model Attributes for Fashion Engine
export interface ModelAttributes {
    ethnicity: 'Indian' | 'Asian' | 'Black' | 'Caucasian' | 'Hispanic' | 'Middle Eastern' | 'Mixed';
    gender: 'Female' | 'Male' | 'Non-Binary';
    age: 'Young Adult' | 'Adult' | 'Mature' | 'Child';
    bodyType: 'Slim' | 'Athletic' | 'Curvy' | 'Plus Size';
    hairStyle: 'Long & Flowing' | 'Short & Chic' | 'Curly/Natural' | 'Updo/Bun' | 'Bald/Buzz';
    hairColor: 'Black' | 'Brunette' | 'Blonde' | 'Red' | 'Silver';
    styling: 'Minimalist' | 'Streetwear' | 'Traditional' | 'High Fashion' | 'Business';
    
    // NEW: Skin & Face Details
    skinTexture?: 'Natural (Pores)' | 'Dewy/Glass' | 'Matte' | 'Freckled' | 'Bronze';
    makeupLook?: 'No Makeup' | 'Soft Glam' | 'Bold Editorial' | 'Avant-Garde';
}

// NEW: The 5-Step Mandatory Flow Answers
// Updated to support Multi-Select (arrays)
export interface QuestionnaireAnswers {
  marketing_type: string | string[]; // Changed from design_mode
  design_mode: string | string[]; // Kept for legacy compatibility
  presentation: string | string[];
  composition: string | string[];
  vibe: string | string[];
  background: string | string[];
  info: string | string[];
  platform: string | string[];
}

export interface BatchOptions {
  customInstructions: string;
  avoidElements: string;
  count: number;
}

export interface CreativeConfig {
  // Core Image
  productImage: string; // Legacy: Primary image
  productImages?: string[]; // NEW: Multiple images support
  aspectRatio: AspectRatio;
  
  // NEW: Style Reference (The Mimic Engine)
  styleReferenceImage?: string; // Base64 of a mood board/reference photo
  
  // NEW: Face Identity Reference
  faceReferenceImage?: string; // Base64 of a specific person to swap/use
  
  // NEW: Presentation (Fashion Model Engine)
  presentation: 'Product Focus' | 'On Model' | 'Lifestyle Scene';
  
  // NEW: Detailed Model Config (Replaces simple string settings)
  modelAttributes?: ModelAttributes;
  modelSettings?: { // Legacy fallback
      demographic: string; 
      pose: string;
  };

  // Creative Direction
  renderEngine?: RenderEngine; // The new engine selector
  marketingType?: MarketingContentType; // NEW: The goal of the image
  layoutMode?: LayoutMode; // NEW: The Graphic Design layout engine
  theme: CreativeTheme;
  mood: LightingMood;
  elements: SmartProp[]; // List of active props
  
  // Background/Environment (Natural Language or from Wizard)
  backgroundDescription: string;
  customStyleDescription?: string; // THE "1000+ FEATURES" HOOK: AI detailed description
  
  // Text Overlay
  textOverlay: TextConfig;

  // AI Settings (Hidden Complexity)
  upscale: boolean;
  negativePrompt?: string; // What to avoid
  seed?: number; // Reproducibility
  
  // NEW: Creativity Engine
  promptMagic: boolean; // "Enhance Prompt" toggle
  creativityLevel: 'Strict' | 'Balanced' | 'Wild'; // Temperature control
  camera: CameraConfig;

  // NEW: Context from the 5-Step Flow
  questionnaire?: QuestionnaireAnswers;
  
  // NEW: Manual Mode Override
  rawPromptOverride?: string;
  
  // Internal tracking
  _batchId?: string;
  
  // NEW: Batch Context
  batchOptions?: BatchOptions;
}

// --- SHARED / UTILS ---

export interface InspirationCard {
  id: string;
  title: string;
  category: string;
  promptSnippet: string;
  color: string;
  icon: any;
  config: Partial<CreativeConfig>;
}

export interface WizardOption {
  id: string;
  title: string;
  description: string;
  icon?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  config: CreativeConfig;
  timestamp: number;
}

export interface GeneratedVideo {
    url: string;
    prompt: string;
    timestamp: number;
    parentImageId?: string; // Link to the image it was generated from
}

export interface CopyOption {
  platform: 'Instagram' | 'LinkedIn' | 'Story' | 'Ad';
  title: string; // The "Angle" e.g., "How it's Made"
  headline: string;
  subheading: string;
  body: string;
  tagline: string;
  suggestedFont: 'Modern Sans' | 'Classic Serif' | 'Handwritten' | 'Bold Display';
  suggestedColor: 'Brand Contrast' | 'Black' | 'White' | 'Gold';
  hashtags?: string[];
}

export type AspectRatio = '1:1' | '3:4' | '4:3' | '16:9' | '9:16' | '4:5' | '9:21' | '1366x768';