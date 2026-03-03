import React, { useState, useEffect } from 'react';
import StepOnboarding from './components/StepOnboarding';
import StepWizard from './components/StepWizard';
import StepStudio from './components/StepStudio';
import Sidebar from './components/Sidebar';
import { ToastProvider } from './components/Toast';
import { BrandProfile, Product, CreativeConfig, ProductAnalysis } from './types';
import { loadSession, saveSession } from './services/storageService';
import { Menu, Zap, Key, ExternalLink } from 'lucide-react';

const ProAccessGate: React.FC<{ onGranted: () => void }> = ({ onGranted }) => {
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        const check = async () => {
            // @ts-ignore - Assuming window.aistudio exists in the environment per instructions
            if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
                const hasKey = await window.aistudio.hasSelectedApiKey();
                if (hasKey) onGranted();
            }
            setChecking(false);
        };
        check();
    }, [onGranted]);

    const handleOpenSelect = async () => {
        // @ts-ignore
        if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
            await window.aistudio.openSelectKey();
            onGranted(); // Proceed immediately after triggering as per guidelines to mitigate race condition
        }
    };

    if (checking) return null;

    return (
        <div className="fixed inset-0 z-[200] bg-background flex flex-col items-center justify-center p-6 text-center animate-fade-in">
            <div className="max-w-md w-full bg-[#18181b] border border-primary/20 p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full transform scale-150 opacity-20 pointer-events-none"></div>
                
                <div className="relative z-10">
                    <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-primary/20 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                        <Key className="text-primary w-10 h-10" />
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-4 tracking-tight">Pro Studio Access</h1>
                    <p className="text-gray-400 mb-8 leading-relaxed">
                        Lumina uses premium <span className="text-white font-semibold">Gemini 3 Pro</span> and <span className="text-white font-semibold">Veo</span> models for high-fidelity generation. To proceed, please select a paid Google AI API key.
                    </p>
                    <button 
                        onClick={handleOpenSelect}
                        className="w-full py-4 bg-primary hover:bg-primaryHover text-black font-black rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] mb-6 flex items-center justify-center gap-2"
                    >
                        Select API Key <Key size={20}/>
                    </button>
                    <a 
                        href="https://ai.google.dev/gemini-api/docs/billing" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-xs text-gray-500 hover:text-primary transition-colors flex items-center justify-center gap-1 group"
                    >
                        Learn about API billing <ExternalLink size={12} className="group-hover:translate-x-0.5 transition-transform"/>
                    </a>
                </div>
            </div>
        </div>
    );
};

const AppContent: React.FC = () => {
  const [step, setStep] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [proAccessGranted, setProAccessGranted] = useState(false);
  
  // State
  const [brand, setBrand] = useState<BrandProfile | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [uploadedProductImages, setUploadedProductImages] = useState<string[]>([]);
  const [creativeConfig, setCreativeConfig] = useState<CreativeConfig | null>(null);

  // Load Session on Mount
  useEffect(() => {
      const init = async () => {
          const session = await loadSession();
          if (session) {
              if (session.step) setStep(session.step);
              if (session.brand) setBrand(session.brand);
              if (session.product) setSelectedProduct(session.product);
              if (session.productImages) setUploadedProductImages(session.productImages);
              if (session.config) setCreativeConfig(session.config);
          }
      };
      init();
  }, []);

  // Save Session on State Change
  useEffect(() => {
      if (step > 1) {
          saveSession({
              step,
              brand: brand || undefined,
              product: selectedProduct || undefined,
              productImages: uploadedProductImages,
              config: creativeConfig || undefined
          });
      }
  }, [step, brand, selectedProduct, uploadedProductImages, creativeConfig]);

  // STEP 1: Setup & Analysis
  const handleSetupComplete = async (
    brandData: BrandProfile, 
    productName: string, 
    productImages: string[],
    analysisData?: { visualDetails: string, analysis?: ProductAnalysis }
  ) => {
    setIsLoading(true);
    try {
      setBrand(brandData);
      setUploadedProductImages(productImages);

      const newProduct: Product = {
        id: 'prod-custom',
        name: productName,
        description: 'Uploaded Product',
        category: analysisData?.analysis?.identity.category || 'Custom',
        visualContext: analysisData?.visualDetails || 'Standard product',
        analysis: analysisData?.analysis
      };
      
      setSelectedProduct(newProduct);
      setStep(2); // Go directly to Wizard
    } catch (error) {
      console.error("Error in setup:", error);
      alert("Something went wrong setting up the studio.");
    } finally {
      setIsLoading(false);
    }
  };

  // STEP 2 -> 3: Wizard Complete
  const handleWizardComplete = (config: CreativeConfig) => {
    setCreativeConfig(config);
    setStep(3); // Go to Studio
  };

  // Handle Back Navigation (Preserving Data)
  const handleBackToStart = () => {
      setStep(1);
  };

  const handleBackToWizard = () => {
      setStep(2);
  };

  return (
    <div className="flex min-h-screen bg-background text-gray-100 font-sans selection:bg-primary/30">
      
      {/* PRO ACCESS GATE */}
      {!proAccessGranted && (
          <ProAccessGate onGranted={() => setProAccessGranted(true)} />
      )}

      {/* Show Sidebar only in Steps 1 & 2 */}
      {step < 3 && (
        <Sidebar 
            currentStep={step} 
            brand={brand} 
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
        />
      )}

      <main className={`flex-1 w-full transition-all duration-300 relative ${step < 3 ? 'md:pl-0' : ''}`}>
        
        {/* Mobile Header for Steps 1 & 2 */}
        {step < 3 && (
            <div className="md:hidden flex items-center justify-between p-4 border-b border-white/5 bg-[#0c0c0e]">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-tr from-primary to-purple-500 rounded-lg flex items-center justify-center">
                        <Zap className="text-white w-4 h-4 fill-white" />
                    </div>
                    <span className="font-bold text-lg">Lumina</span>
                </div>
                <button 
                    onClick={() => setIsSidebarOpen(true)}
                    className="p-2 text-gray-400 hover:text-white"
                >
                    <Menu size={24}/>
                </button>
            </div>
        )}

        <div className="h-full w-full">
          
          {step === 1 && (
            <div className="p-4 md:p-8 max-w-[1600px] mx-auto">
              <StepOnboarding 
                onComplete={handleSetupComplete} 
                isLoading={isLoading}
                initialData={brand && selectedProduct ? {
                    brandName: brand.name,
                    productName: selectedProduct.name,
                    productImages: uploadedProductImages
                } : undefined}
              />
            </div>
          )}

          {step === 2 && selectedProduct && brand && (
            <div className="p-4 md:p-8 max-w-[1600px] mx-auto">
              <StepWizard 
                product={selectedProduct}
                brand={brand}
                productImages={uploadedProductImages}
                onComplete={handleWizardComplete}
                onBack={handleBackToStart}
              />
            </div>
          )}

          {step === 3 && brand && selectedProduct && creativeConfig && (
            <StepStudio 
              brand={brand} 
              product={selectedProduct} 
              initialConfig={creativeConfig}
              onBack={handleBackToWizard}
              onRestart={handleBackToStart}
            />
          )}

        </div>
      </main>
    </div>
  );
};

const App: React.FC = () => (
    <ToastProvider>
        <AppContent />
    </ToastProvider>
);

export default App;