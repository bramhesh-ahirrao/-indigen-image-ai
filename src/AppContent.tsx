import React, { useState, useEffect } from 'react';
import StepOnboarding from './components/StepOnboarding';
import StepWizard from './components/StepWizard';
import StepStudio from './components/StepStudio';
import Sidebar from './components/Sidebar';
import TokenStore from './components/TokenStore';
import { ToastProvider } from './components/Toast';
import { loadSession, saveSession } from './services/storageService';
import { aiAPI } from './services/apiService';
import { BrandProfile, Product, CreativeConfig } from './types';
import { Menu, Zap, Key, ExternalLink, LogOut, ShoppingCart } from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  tokens: {
    available: number;
    used: number;
    totalPurchased: number;
  };
  subscription: {
    plan: string;
    status: string;
  };
}

interface AppContentProps {
  user: User;
  onLogout: () => void;
  onUpdateUser: (user: User) => void;
}

const AppContent: React.FC<AppContentProps> = ({ user, onLogout, onUpdateUser }) => {
  const [step, setStep] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showTokenStore, setShowTokenStore] = useState(false);
  const [tokenBalance, setTokenBalance] = useState(user.tokens.available);
  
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

  // Update token balance
  const updateTokenBalance = async () => {
    try {
      const response = await aiAPI.getTokenBalance();
      setTokenBalance(response.data.balance.available);
      onUpdateUser({ ...user, tokens: response.data.balance });
    } catch (error) {
      console.error('Error updating token balance:', error);
    }
  };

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
    analysisData?: { visualDetails: string, analysis?: any }
  ) => {
    setIsLoading(true);
    try {
      // Check token balance
      if (tokenBalance < 10) {
        alert('Insufficient tokens. Please purchase more tokens to continue.');
        setShowTokenStore(true);
        setIsLoading(false);
        return;
      }

      setBrand(brandData);
      setUploadedProductImages(productImages);

      const newProduct: Product = {
        id: 'prod-custom',
        name: productName,
        description: 'Uploaded Product',
        category: analysisData?.analysis?.identity?.category || 'Custom',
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
    <ToastProvider>
      <div className="flex min-h-screen bg-background text-gray-100 font-sans selection:bg-primary/30">
        
        {/* Header with User Info */}
        <div className="fixed top-0 right-0 z-50 p-4 flex items-center space-x-4 bg-surface/80 backdrop-blur-sm rounded-bl-lg">
          <div className="text-sm">
            <span className="text-white font-semibold">{user.name}</span>
            <div className="text-gray-400">{tokenBalance} tokens</div>
          </div>
          <button
            onClick={() => setShowTokenStore(true)}
            className="bg-primary text-black px-3 py-1 rounded-md text-sm font-bold hover:bg-primaryHover flex items-center"
          >
            <ShoppingCart size={16} className="mr-1" />
            Buy Tokens
          </button>
          <button
            onClick={onLogout}
            className="text-gray-400 hover:text-white"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>

        {/* Show Sidebar only in Steps 1 & 2 */}
        {step < 3 && (
          <Sidebar 
            currentStep={step} 
            brand={brand} 
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            tokenBalance={tokenBalance}
            onShowTokenStore={() => setShowTokenStore(true)}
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
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-400">{tokenBalance} tokens</span>
                <button 
                  onClick={() => setIsSidebarOpen(true)}
                  className="p-2 text-gray-400 hover:text-white"
                >
                  <Menu size={24}/>
                </button>
              </div>
            </div>
          )}

          <div className="h-full w-full">
            
            {step === 1 && (
              <div className="p-4 md:p-8 max-w-[1600px] mx-auto">
                <StepOnboarding 
                  onComplete={handleSetupComplete} 
                  isLoading={isLoading}
                  tokenBalance={tokenBalance}
                  onShowTokenStore={() => setShowTokenStore(true)}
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
                  tokenBalance={tokenBalance}
                  onShowTokenStore={() => setShowTokenStore(true)}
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
                tokenBalance={tokenBalance}
                onUpdateTokenBalance={updateTokenBalance}
                onShowTokenStore={() => setShowTokenStore(true)}
              />
            )}

          </div>
        </main>

        {/* Token Store Modal */}
        {showTokenStore && (
          <TokenStore 
            onClose={() => setShowTokenStore(false)}
            onTokensPurchased={updateTokenBalance}
          />
        )}
      </div>
    </ToastProvider>
  );
};

export default AppContent;