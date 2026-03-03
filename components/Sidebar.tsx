
import React from 'react';
import { Layout, Wand2, Image as ImageIcon, ChevronRight, Zap, X, Home } from 'lucide-react';
import { BrandProfile } from '../types';

interface SidebarProps {
  currentStep: number;
  brand: BrandProfile | null;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentStep, brand, isOpen, onClose }) => {
  const steps = [
    { id: 1, label: 'Setup & Analysis', icon: Layout },
    { id: 2, label: 'Creative Wizard', icon: Wand2 },
    { id: 3, label: 'Creation Studio', icon: ImageIcon },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden"
            onClick={onClose}
        ></div>
      )}

      {/* Sidebar Container */}
      <div className={`
        fixed top-0 left-0 h-screen bg-[#0c0c0e] border-r border-white/5 flex flex-col p-6 z-50 transition-transform duration-300 w-72
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
        md:translate-x-0 md:static md:flex
      `}>
        <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-tr from-primary to-purple-500 rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                <Zap className="text-white w-6 h-6 fill-white" />
                </div>
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-white leading-none">Lumina</h1>
                    <span className="text-xs text-gray-500 font-medium tracking-widest uppercase">Brand Studio</span>
                </div>
            </div>
            {/* Mobile Close Button */}
            <button onClick={onClose} className="md:hidden text-gray-400 hover:text-white">
                <X size={24} />
            </button>
        </div>

        <nav className="flex-1 space-y-3">
            {steps.map((step) => {
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            
            return (
                <div
                key={step.id}
                className={`group flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 relative overflow-hidden ${
                    isActive 
                    ? 'bg-white/5 text-white shadow-inner' 
                    : isCompleted 
                        ? 'text-gray-300 hover:bg-white/5 hover:text-white' 
                        : 'text-gray-600'
                }`}
                >
                {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-full my-3"></div>
                )}
                <step.icon size={20} className={`transition-colors ${isActive ? 'text-primary' : isCompleted ? 'text-green-500' : 'group-hover:text-gray-300'}`} />
                <span className={`text-sm font-medium ${isActive ? 'font-semibold' : ''}`}>{step.label}</span>
                {isActive && <ChevronRight size={16} className="ml-auto text-primary animate-pulse" />}
                </div>
            );
            })}
        </nav>

        {brand && (
            <div className="mt-auto">
                <div className="bg-gradient-to-b from-surfaceHighlight/50 to-surface/50 border border-white/5 p-4 rounded-xl backdrop-blur-sm">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">Active Session</p>
                    <div className="flex items-center gap-3">
                        {brand.logoData ? (
                            <img src={brand.logoData} alt="Brand" className="w-10 h-10 rounded-lg object-contain bg-white/5 p-1" />
                        ) : (
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-xs font-bold border border-white/10">
                            {brand.name.substring(0, 2).toUpperCase()}
                            </div>
                        )}
                        <div className="overflow-hidden">
                            <p className="text-sm font-semibold text-white truncate">{brand.name}</p>
                            <p className="text-xs text-gray-400 truncate opacity-70">Gemini 3 Pro Active</p>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>
    </>
  );
};

export default Sidebar;
