import { GoogleGenAI, Type, Schema, VideoGenerationReferenceType } from "@google/genai";
import { BrandProfile, Product, AspectRatio, ChatMessage, CreativeConfig, CopyOption, ProductAnalysis, BatchOptions, CreativeTheme, ModelAttributes, GroundingSource } from "../types";
import { getAIKnowledge } from "./storageService";

// Helper to get client instance
const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.error("API_KEY is missing in environment variables.");
        throw new Error("API Key Missing");
    }
    return new GoogleGenAI({ apiKey });
};

const extractAndParseJSON = (text: string): any => {
  if (!text) return null;
  // Remove markdown code blocks
  let cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
  
  // Attempt standard parse
  let parsed = null;
  try { 
      parsed = JSON.parse(cleaned); 
  } catch (e) {
    // Fallback: Try to find array or object brackets
    const arrayMatch = cleaned.match(/\[([\s\S]*)]/);
    if (arrayMatch) { try { parsed = JSON.parse(arrayMatch[0]); } catch (e2) {} }
    if (!parsed) {
        const objectMatch = cleaned.match(/\{([\s\S]*)\}/);
        if (objectMatch) { try { parsed = JSON.parse(objectMatch[0]); } catch (e3) {} }
    }
  }

  // Handle cases where result is wrapped in a key
  if (parsed && !Array.isArray(parsed) && typeof parsed === 'object') {
      // If the API returns { "result": [...] }
      for (const key of Object.keys(parsed)) {
          if (Array.isArray(parsed[key]) && parsed[key].length > 0) return parsed[key];
      }
  }

  return parsed;
};

// --- IMAGE HELPERS ---
const getMimeType = (dataUrl: string): string => {
    try {
        const match = dataUrl.match(/^data:(.*);base64,/);
        return match ? match[1] : 'image/png';
    } catch (e) {
        return 'image/png';
    }
};

const getBase64Data = (dataUrl: string): string => {
    try {
        if (dataUrl.includes(';base64,')) {
            return dataUrl.split(';base64,')[1];
        }
        return dataUrl;
    } catch (e) {
        return "";
    }
};

// --- AUTO-CONVERT UNSUPPORTED FORMATS (SVG -> PNG) ---
const ensureSupportedImage = async (dataUrl: string): Promise<string> => {
    const mime = getMimeType(dataUrl);
    
    if (mime === 'image/svg+xml' || mime === 'image/svg') {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.drawImage(img, 0, 0);
                    resolve(canvas.toDataURL('image/png'));
                } else {
                    resolve(dataUrl);
                }
            };
            img.onerror = () => resolve(dataUrl);
            img.src = dataUrl;
        });
    }
    return dataUrl;
};

// --- HELPER: PROCESS MASS GEN ---
const processMassGenResponse = (text: string, baseConfig: CreativeConfig, isFashion: boolean, isFood: boolean, forceNoText: boolean = false): CreativeConfig[] => {
    const rawResults: any[] = extractAndParseJSON(text) || [];
    return rawResults.map((res: any, idx: number) => {
        const config: CreativeConfig = {
            ...baseConfig,
            _batchId: res.campaignName || `Campaign Shot ${idx + 1}`,
            theme: (res.theme || 'Modern Minimal') as any,
            mood: (res.mood || 'Studio Bright') as any,
            backgroundDescription: res.backgroundDescription || "Professional studio background",
            elements: res.elements || [],
            layoutMode: res.layoutMode || baseConfig.layoutMode,
            renderEngine: (res.renderEngine || 'Photon Hyper-Real') as any,
            camera: res.camera || { angle: 'Eye-Level', lens: 'Standard (50mm)', aperture: 'f/8 (Sharp Everywhere)' },
            textOverlay: {
                ...baseConfig.textOverlay,
                enabled: false, // FORCE DISABLE OVERLAY as per request
                headline: res.textOverlay?.headline || "LUMINA",
                subheading: res.textOverlay?.subheading || "COLLECTION",
                color: (res.textOverlay?.color || 'White') as any,
                font: 'Bold Display'
            }
        };

        if (isFashion && config.presentation === 'On Model') {
             const currentAttrs = config.modelAttributes || baseConfig.modelAttributes || {
                ethnicity: 'Indian', gender: 'Female', age: 'Young Adult', bodyType: 'Slim',
                hairStyle: 'Long & Flowing', hairColor: 'Black', styling: 'Streetwear',
                skinTexture: 'Natural (Pores)', makeupLook: 'No Makeup'
             };
             config.modelAttributes = currentAttrs;
        } else if (isFood) {
            if (config.layoutMode !== 'Lifestyle Action') {
                config.presentation = 'Product Focus';
            }
        }
        return config;
    });
}

// --- PROMPT MAGIC FIX ---
export const enhancePrompt = async (rawPrompt: string): Promise<string> => {
    const ai = getClient();
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Role: Professional Photographer. Task: Rewrite this simple prompt into a highly detailed, professional Midjourney-style prompt. Focus on lighting, texture, camera angles, and atmosphere. Keep it under 50 words. Input: "${rawPrompt}"`
        });
        return response.text?.trim() || rawPrompt;
    } catch (e) {
        return rawPrompt;
    }
}

// --- DEEP ANALYSIS WITH BRAND RESEARCH ---
export const analyzeProductImage = async (base64Images: string[], websiteUrl?: string, manualDescription?: string): Promise<{ name: string, analysis: ProductAnalysis, visualDetails: string }> => {
    const ai = getClient();
    try {
        console.log(`--- STARTING AI BRAIN ANALYSIS (${base64Images.length} images) ---`);
        
        const parts: any[] = [];
        
        // Process up to 4 images to avoid hitting limits or excessive latency, but allow multiple perspectives
        const maxImages = 4;
        for (let i = 0; i < Math.min(base64Images.length, maxImages); i++) {
            const processedImage = await ensureSupportedImage(base64Images[i]);
            const base64Data = getBase64Data(processedImage);
            const mimeType = getMimeType(processedImage);
            parts.push({ inlineData: { mimeType: mimeType, data: base64Data } });
        }
        
        // 1. OCR & BRAND DETECTION (Using Pro with Search)
        // UNIVERSAL PROMPT: Designed for IT, Soap, Fashion, Industrial, EVERYTHING.
        const researchPrompt = `
            SYSTEM INSTRUCTION: You are a Universal Brand Analyst.
            The user provided ${Math.min(base64Images.length, maxImages)} images. This could be a physical product (box, bottle, shoe) OR a digital asset (Logo for IT company, App icon, Website screenshot).

            ADDITIONAL CONTEXT (High Priority):
            ${websiteUrl ? `- Website Link Provided: ${websiteUrl} (USE SEARCH to extract details from this URL).` : ''}
            ${manualDescription ? `- User Description: "${manualDescription}"` : ''}

            TASK 1: UNIVERSAL IDENTIFICATION
            - What is this? Is it a "Physical Consumer Good" (Soap, Food, Perfume), "Fashion Item" (Dress, Shoe), "Industrial Tool", or "Intangible Brand/Logo" (IT Company, Service, SaaS)?
            - OCR: Extract ALL visible text (Brand Name, Taglines).

            TASK 2: ONLINE RESEARCH (Grounding)
            - Use Google Search to find this brand or product, specifically looking at: ${websiteUrl || 'the brand identity visible in the images'}.
            - Identify BRAND COLORS (Hex), VIBE, and TARGET AUDIENCE.

            TASK 3: ANALYSIS MAPPING
            - If IT/Service: Ingredients = "Core Features", Texture = "UI Style".
            - If Physical: Ingredients = "Materials/Ingredients", Texture = "Surface Finish".

            JSON OUTPUT STRUCTURE:
            {
                "brandName": "Exact string",
                "productName": "Exact string",
                "brandVibe": "e.g. Corporate Tech, Earthy Luxury, Neon Pop",
                "brandColors": ["#Hex1", "#Hex2"],
                "category": "e.g. IT & Software, Skincare, Industrial Equipment",
                "isPhysical": boolean, 
                "visualDetails": "Description for AI generation reference"
            }
        `;

        // Add prompt as the last part
        parts.push({ text: researchPrompt });

        const response = await ai.models.generateContent({
            model: "gemini-3-pro-preview", // Use Pro for Search Grounding and heavy reasoning
            contents: { parts: parts },
            config: { 
                tools: [{ googleSearch: {} }],
                // responseMimeType: "application/json" // REMOVED to prevent 500 error with tools
            }
        });
        
        console.log("--- AI BRAIN RAW RESPONSE ---", response.text);
        const result = extractAndParseJSON(response.text || "{}");
        
        // Extract Grounding Chunks (Citations)
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const sources: GroundingSource[] = groundingChunks.map((chunk: any) => ({
            title: chunk.web?.title,
            uri: chunk.web?.uri
        })).filter((s: any) => s.uri);

        console.log("--- PARSED ANALYSIS ---", result);
        
        const fallbackAnalysis: ProductAnalysis = {
            identity: { 
                category: result?.category || "General", 
                subCategory: "Standard", 
                isEdible: false, 
                texture: "Standard", 
                targetConsumer: "General",
                isPhysical: result?.isPhysical ?? true
            },
            brandResearch: {
                detectedName: result?.brandName || "New Brand",
                brandVibe: result?.brandVibe || "Clean Professional",
                brandColors: result?.brandColors || [],
                socialStyle: "High Quality Studio",
                marketingAngles: ["Quality", "Reliability"],
                groundingSources: sources // Pass citations to UI
            },
            ingredients: { primary: [], naturalCues: "None", origin: "Unknown" },
            process: { method: "Standard", artisanalLevel: "None" },
            culture: { heritageConnection: "None", tribalRelevance: "None" },
            visuals: { lightingPreference: "Studio", textureHarmony: "Balanced", logoDescription: "Detected Logo", packageText: result?.brandName || "Brand", dominantColors: result?.brandColors || [] },
            dimensions: { size: result?.isPhysical ? "Medium/Handheld" : "Intangible/Digital", isCombo: false, productCount: 1 },
            story: { coreMessage: "Integrity", emotionalResponse: "Trust" },
            constraints: { whatAvoid: "Clutter", educationNeeded: false }
        };

        return {
            name: result?.productName || result?.brandName || "Brand Identity",
            visualDetails: result?.visualDetails || "Clean brand identity and logo.",
            analysis: fallbackAnalysis
        };
    } catch (e) { 
        console.error("Deep Analysis failed:", e);
        return { 
            name: "New Project", 
            visualDetails: "Clean brand representation.",
            analysis: {
                identity: { category: "Unknown", subCategory: "Unknown", isEdible: false, texture: "Unknown", targetConsumer: "Unknown", isPhysical: true },
                brandResearch: {
                    detectedName: "Unknown",
                    brandVibe: "Modern",
                    brandColors: [],
                    socialStyle: "Standard",
                    marketingAngles: []
                },
                ingredients: { primary: [], naturalCues: "", origin: "" },
                process: { method: "", artisanalLevel: "" },
                culture: { heritageConnection: "", tribalRelevance: "" },
                visuals: { lightingPreference: "", textureHarmony: "", logoDescription: "", packageText: "", dominantColors: [] },
                dimensions: { size: "Medium/Handheld", isCombo: false, productCount: 1 },
                story: { coreMessage: "", emotionalResponse: "" },
                constraints: { whatAvoid: "", educationNeeded: false }
            }
        }; 
    }
}

// --- STORY MODE: INSTAGRAM CAROUSEL SEQUENCE ---
export const generateStorySequence = async (product: Product, brand: BrandProfile, baseConfig: CreativeConfig): Promise<CreativeConfig[]> => {
    const ai = getClient();
    const modelName = "gemini-3-flash-preview";

    // Use current time to seed variety in prompts
    const varietySeed = Date.now();

    const prompt = `
        ROLE: Expert Amazon/Instagram Listing Designer.
        CONTEXT: 
        - Brand: ${brand.name}
        - Product: ${product.name}
        - Description: ${product.manualDescription || product.description}
        - Website Source: ${brand.website} (Prioritize style from here if known)
        
        TASK: Create a 6-slide "High-Converting" Product Listing.
        CRITICAL: Generate a NEW, UNIQUE concept different from generic templates.
        Seed: ${varietySeed}.
        
        NARRATIVE ANGLES (Pick ONE randomly):
        1. "The Origin Story" (Ingredients/Process)
        2. "Day in the Life" (User Journey)
        3. "Problem vs Solution" (Before/After)
        4. "Sensory Explosion" (Taste/Texture focus)
        
        Return JSON array of 6 config objects.
        Fields: campaignName (Slide title), narrativeContext, backgroundDescription, elements (array), layoutMode, presentation.
    `;

    try {
        const response = await ai.models.generateContent({
            model: modelName, 
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                thinkingConfig: { thinkingBudget: 0 }
            }
        });
        
        const rawResults: any[] = extractAndParseJSON(response.text || "[]") || [];
        
        return rawResults.map((res: any) => ({
            ...baseConfig,
            _batchId: res.campaignName,
            aspectRatio: '1:1',
            customStyleDescription: res.narrativeContext, 
            backgroundDescription: res.backgroundDescription,
            elements: res.elements || [],
            layoutMode: (res.layoutMode || 'Standard') as any,
            presentation: (res.presentation || 'Product Focus') as any,
            camera: res.camera || baseConfig.camera,
            textOverlay: {
                ...baseConfig.textOverlay,
                enabled: false,
                headline: res.textOverlay?.headline || product.name,
                subheading: res.textOverlay?.subheading || "Premium Quality",
            },
            modelAttributes: baseConfig.modelAttributes
        }));

    } catch (e) {
        console.error("Story Gen Failed", e);
        return [];
    }
};

// --- CHAOS MODE ---
export const generateChaosConcepts = async (product: Product, brand: BrandProfile, baseConfig: CreativeConfig): Promise<CreativeConfig[]> => {
    const ai = getClient();
    const modelName = "gemini-3-flash-preview";
    
    // Dynamic chaos based on product category to be "Related but Unthinkable"
    const category = product.category || "General Product";
    
    const prompt = `
        ROLE: Avant-Garde AI Creative Director.
        TASK: Invent 10 RADICAL, surreal visual concepts for: "${product.name}" (${category}).
        
        CONSTRAINT: The chaos must be THEMATICALLY RELATED to the product function/vibe, but visually exaggerated to the extreme.
        
        EXAMPLES:
        - If Shoe: Stepping on a cloud made of neon lights, or running on the rings of Saturn.
        - If Drink: Exploding into an ocean of fruit, or frozen inside a glacier.
        - If Cream: Melting into liquid gold, or floating in zero-gravity milk.
        - If IT/Logo: Transforming into a digital city of glass data streams.
        
        DO NOT use generic "studio" backgrounds. Go WILD.
        
        Return JSON array of 10 config objects with: campaignName, theme, mood, backgroundDescription, layoutMode.
    `;

    try {
        const response = await ai.models.generateContent({
            model: modelName, 
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                thinkingConfig: { thinkingBudget: 0 } 
            }
        });
        
        // Pass 'true' for forceNoText to let chaos reign, but we handle the config mapping specifically here
        const rawResults = extractAndParseJSON(response.text || "[]");
        return rawResults.map((res: any, idx: number) => ({
            ...baseConfig,
            _batchId: res.campaignName || `Chaos Concept ${idx + 1}`,
            theme: 'Cyberpunk City', // Default to something wild, or let prompt override
            mood: res.mood || 'Neon Glow',
            backgroundDescription: res.backgroundDescription,
            layoutMode: 'Streetwear Poster', // Force a more chaotic layout engine
            renderEngine: 'Cinematic Grade',
            creativityLevel: 'Wild',
            textOverlay: { enabled: false, headline: '', subheading: '', font: 'Sans (Modern)', color: 'White', position: 'Center' }
        }));

    } catch (e) {
        console.warn("Chaos Gen Failed", e);
        return [];
    }
};

// --- INPAINTING ---
export const editProductImage = async (originalImage: string, maskImage: string | null, prompt: string): Promise<string> => {
    const ai = getClient();
    const processedImage = await ensureSupportedImage(originalImage);
    const mime = getMimeType(processedImage);
    const data = getBase64Data(processedImage);
    
    const parts: any[] = [{ inlineData: { mimeType: mime, data: data } }];

    if (maskImage) {
        const processedMask = await ensureSupportedImage(maskImage);
        parts.push({ inlineData: { mimeType: getMimeType(processedMask), data: getBase64Data(processedMask) } });
    }

    parts.push({ text: `Edit this image: ${prompt}` });

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-image",
            contents: { parts: parts }
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
        }
        throw new Error("No image generated");
    } catch (e) {
        throw e;
    }
};

// --- MASS PRODUCTION BRAIN ---
export const generateMassConcepts = async (product: Product, brand: BrandProfile, baseConfig: CreativeConfig): Promise<CreativeConfig[]> => {
    const ai = getClient();
    const modelName = "gemini-3-flash-preview";

    const prompt = `
        ROLE: Visionary Creative Director.
        TASK: Create 15 unique campaign shots for "${product.name}".
        Provide diverse themes, lighting, and environments.
        Return JSON array of 15 config objects with: campaignName, theme, mood, backgroundDescription, layoutMode.
    `;

    try {
        const response = await ai.models.generateContent({
            model: modelName, 
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                thinkingConfig: { thinkingBudget: 0 }
            }
        });
        return processMassGenResponse(response.text || "[]", baseConfig, false, false);
    } catch (e: any) {
        console.error("Mass Gen Failed", e);
        return [];
    }
};

// --- SMART BATCH CONFIGS ---
export const generateBatchConfigs = async (product: Product, brand: BrandProfile, baseConfig: CreativeConfig, batchOptions?: BatchOptions): Promise<CreativeConfig[]> => {
    const ai = getClient();
    const count = batchOptions?.count || 4;
    const prompt = `Generate ${count} distinct creative variation configs for "${product.name}". Return JSON array.`;
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        const results: any[] = extractAndParseJSON(response.text || "[]");
        return results.map((res: any) => ({
            ...baseConfig,
            theme: res.theme || baseConfig.theme,
            mood: res.mood || baseConfig.mood,
            backgroundDescription: res.backgroundDescription || baseConfig.backgroundDescription,
            elements: res.elements || [],
            layoutMode: res.layoutMode || baseConfig.layoutMode,
        }));
    } catch(e) {
        return Array(count).fill(baseConfig);
    }
}

// --- MAIN IMAGE GENERATION ---
export const generateProductImage = async (brand: BrandProfile, product: Product, config: CreativeConfig, manualInstruction?: string, history?: ChatMessage[], isChaosMode?: boolean): Promise<{ url: string, prompt: string }> => {
    const ai = getClient();
    
    const parts: any[] = [];
    
    // 1. Product Image (Always first for reference)
    // IMPORTANT: For "Source of Truth", the image comes first.
    parts.push({ 
        inlineData: { 
            mimeType: getMimeType(config.productImage), 
            data: getBase64Data(config.productImage) 
        } 
    });

    let mainPrompt = "";

    // 2. REFERENCE MODE LOGIC (If style reference exists)
    if (config.styleReferenceImage) {
        // Add the reference image as the second image
        parts.push({ 
            inlineData: { 
                mimeType: getMimeType(config.styleReferenceImage), 
                data: getBase64Data(config.styleReferenceImage) 
            } 
        });

        mainPrompt = `
        TASK: STRICT COMPOSITION & STYLE TRANSFER.
        
        INPUTS:
        - Image 1: THE PRODUCT (Subject to be advertised).
        - Image 2: THE REFERENCE (Layout, Lighting, Composition to copy).
        
        INSTRUCTIONS:
        1. RECREATE the exact visual structure of Image 2.
        2. REPLACE the subject in Image 2 with the Product from Image 1.
        3. KEEP the background of Image 2.
        
        Product Description: ${product.name}.
        Context: ${config.backgroundDescription}
        ${manualInstruction ? `Additional Note: ${manualInstruction}` : ''}
        `.trim();

    } else {
        // STANDARD + MARKETING CONTENT GENERATION LOGIC
        
        // Brand Identity Injection
        const brandIdentity = product.analysis?.brandResearch;
        const brandConstraint = brandIdentity ? `
            BRAND IDENTITY:
            - Brand: ${brandIdentity.detectedName}
            - Vibe: ${brandIdentity.brandVibe}.
        ` : '';

        // Visual Anchor (To prevent hallucination)
        const visualAnchor = product.visualContext ? `
            VISUAL ANCHOR (SOURCE OF TRUTH):
            The input image contains the REAL product/logo.
            You must PRESERVE the product's packaging, logo, and text EXACTLY as they appear in the input image.
            Do NOT regenerate the text. Do NOT change the font. Do NOT warp the shape.
            The product is: ${product.visualContext}.
        ` : '';

        // Human Model Logic (Prioritized)
        let humanPrompt = "";
        // Strict check if human model is requested
        if (config.presentation === 'On Model' || config.layoutMode === 'Lifestyle Action' || config.marketingType === 'Lifestyle Integration') {
            const m = config.modelAttributes || {
                ethnicity: 'Indian', gender: 'Female', age: 'Young Adult',
                bodyType: 'Slim', hairStyle: 'Long & Flowing', hairColor: 'Black',
                styling: 'Minimalist', skinTexture: 'Natural (Pores)', makeupLook: 'No Makeup'
            };
            
            // Allow "Mixed/Global" to be interpreted loosely
            const eth = m.ethnicity === 'Mixed' ? 'International/Global' : m.ethnicity;
            const gen = m.gender === 'Non-Binary' ? 'Androgynous' : m.gender;

            humanPrompt = `
            CRITICAL SUBJECT: A REALISTIC HUMAN MODEL.
            - Generate a ${m.age} ${eth} ${gen}.
            - Appearance: ${m.bodyType} build, ${m.hairColor} ${m.hairStyle} hair.
            - Styling: ${m.styling} outfit, ${m.makeupLook} makeup.
            - Skin: ${m.skinTexture} skin texture (high detail, pores visible).
            - ACTION: The model is HOLDING or USING the product naturally. 
            - The product must be in their hand or near their face, consistent with the product type.
            - Make the interaction look candid and organic.
            `;
        }

        // Marketing Content Logic
        let contentInstruction = "";
        const mType = config.marketingType;

        if (mType === 'Product Infographic') {
            contentInstruction = `
            MODE: INFOGRAPHIC.
            - Layout: Place the product in the CENTER.
            - Graphics: Generate 3-4 sleek floating text lines pointing to the product.
            - Text Content: Use terms like "Organic", "Premium", "Fast Acting".
            - Style: Clean, educational, vector-style icons floating in 3D space.
            `;
        } else if (mType === 'Comparison Split') {
            contentInstruction = `
            MODE: COMPARISON SPLIT SCREEN.
            - Layout: Split the image vertically into two halves.
            - Left Side: "Before" or "Competitor" (Dull, gray).
            - Right Side: "After" or "This Product" (Bright, glowing, perfect).
            - Place the input product PROMINENTLY on the Right Side.
            `;
        } else if (mType === 'Meme / Fun') {
            contentInstruction = `
            MODE: MEME / FUNNY.
            - Style: Internet culture, high impact, funny context.
            - Overlay: Generate large white Impact font text at top/bottom if appropriate.
            - Make the scenario exaggerated and humorous (e.g., product glowing with god rays).
            `;
        } else if (mType === 'Promotional Offer') {
            contentInstruction = `STYLE: Sale Advertisement. Urgent vibe. Include a "SALE" badge.`;
        } else if (mType === 'Brand Identity Showcase') {
            contentInstruction = `
            MODE: CORPORATE BRANDING (IT/SaaS/Service).
            - Object is a LOGO or ICON.
            - Place it on a high-end physical mockup: Glass wall in modern office, Embossed on leather business card, or Holographic projection.
            - Vibe: Professional, Trustworthy, Innovative.
            `;
        }

        mainPrompt = `
        JOB: Product Photography / Composite.
        INPUT IMAGE: This is the product/logo.
        
        INSTRUCTIONS:
        1. ${humanPrompt ? 'Generate the HUMAN MODEL described below first.' : 'Place the product in the center.'}
        2. Seamlessly blend the product from the INPUT IMAGE into the new scene.
        3. ${humanPrompt ? 'Ensure the model is interacting with the product physically (holding/touching).' : 'Ensure the product is grounded on the surface.'}
        
        ${humanPrompt}
        
        ${brandConstraint}
        ${visualAnchor}
        ${contentInstruction}

        SCENE DETAILS:
        - Product Name: ${product.name}
        - Theme: ${config.theme}
        - Mood: ${config.mood}
        - Environment: ${config.backgroundDescription}
        - Props: ${config.elements.join(', ')}
        
        ${manualInstruction ? `USER OVERRIDE: ${manualInstruction}` : ''}
        
        NEGATIVE PROMPT:
        - DO NOT CHANGE THE LOGO.
        - DO NOT CHANGE THE TEXT ON THE PACKAGING.
        - DO NOT WARP THE PRODUCT SHAPE.
        - No cartoonish faces (if human).
        - No floating hands.
        - No blurry product.
        - No extra fingers.
        `.trim();
    }

    // Add prompt as the last part
    parts.push({ text: mainPrompt });

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-pro-image-preview", 
            contents: { parts },
            config: {
                imageConfig: { 
                    aspectRatio: config.aspectRatio === '1366x768' ? '16:9' : config.aspectRatio as any,
                    imageSize: "2K"
                }
            }
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) return { url: `data:image/png;base64,${part.inlineData.data}`, prompt: mainPrompt };
        }
        throw new Error("No image generated");
    } catch (e) {
        // Fallback to flash-image if pro fails
        const fallbackResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash-image", 
            contents: { parts },
            config: { imageConfig: { aspectRatio: config.aspectRatio as any } }
        });
        for (const part of fallbackResponse.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) return { url: `data:image/png;base64,${part.inlineData.data}`, prompt: mainPrompt };
        }
        throw e;
    }
};

export const generateQuickCopy = async (product: Product, brand: BrandProfile): Promise<{ headline: string, subheading: string }> => {
    const ai = getClient();
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Write 3-word headline and 6-word subheading for ${product.name}. Return JSON.`,
            config: { responseMimeType: "application/json" }
        });
        const res = extractAndParseJSON(response.text || "{}");
        return { headline: res.headline || "Premium", subheading: res.subheading || "Best quality" };
    } catch (e) { return { headline: "Premium", subheading: "Best quality" }; }
}

export const generateSurpriseConfig = async (product: Product, brand: BrandProfile, currentImage: string): Promise<CreativeConfig> => {
    const ai = getClient();
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Generate a surprise creative photography config for ${product.name}. Return JSON.`,
            config: { responseMimeType: "application/json" }
        });
        const res = extractAndParseJSON(response.text || "{}");
        return {
            productImage: currentImage,
            aspectRatio: '3:4',
            theme: res.theme || 'Pop Art',
            mood: res.mood || 'Studio Bright',
            backgroundDescription: res.backgroundDescription || 'Abstract background',
            elements: res.elements || [],
            textOverlay: { enabled: false, headline: '', subheading: '', font: 'Sans (Modern)', color: 'White', position: 'Center' },
            upscale: true,
            promptMagic: true,
            creativityLevel: 'Wild',
            camera: { angle: 'Eye-Level', lens: 'Standard (50mm)', aperture: 'f/8 (Sharp Everywhere)' },
            presentation: 'Product Focus'
        } as CreativeConfig;
    } catch(e) { throw e; }
}

export const generateMarketingCopy = async (product: Product, brand: BrandProfile, config: CreativeConfig): Promise<CopyOption[]> => {
    const ai = getClient();
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Write marketing copy for ${product.name} with theme ${config.theme}. Return JSON array.`,
            config: { responseMimeType: "application/json" }
        });
        return extractAndParseJSON(response.text || "[]") || [];
    } catch (e) { return []; }
}

export const generateCinematicVideo = async (imageUrl: string, prompt: string, ratio: string): Promise<string> => {
    const ai = getClient();
    const data = getBase64Data(imageUrl);
    const mime = getMimeType(imageUrl);
    let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt || "Cinematic showcase",
        image: { imageBytes: data, mimeType: mime },
        config: { numberOfVideos: 1, resolution: '720p', aspectRatio: ratio as any }
    });
    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({operation: operation});
    }
    const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!uri) throw new Error("No video generated");
    return `${uri}&key=${process.env.API_KEY}`;
}

export const generate360SpinVideo = async (images: string[]): Promise<string> => {
    const ai = getClient();
    const referenceImagesPayload = images.slice(0, 3).map(img => ({
        image: { imageBytes: getBase64Data(img), mimeType: getMimeType(img) },
        referenceType: 'ASSET' as any 
    }));
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-generate-preview',
      prompt: '360 degree rotating product shot',
      config: { numberOfVideos: 1, referenceImages: referenceImagesPayload as any, resolution: '720p', aspectRatio: '16:9' }
    });
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({operation: operation});
    }
    const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
    return `${uri}&key=${process.env.API_KEY}`;
}

export const refineProductImage = async (imageUrl: string, prompt: string): Promise<string> => {
     const ai = getClient();
     const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
            parts: [
                { inlineData: { mimeType: getMimeType(imageUrl), data: getBase64Data(imageUrl) } },
                { text: `Refine lighting and texture: ${prompt}` }
            ]
        },
        config: { imageConfig: { aspectRatio: "1:1", imageSize: "2K" } }
     });
     for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
     }
     throw new Error("No image generated");
}