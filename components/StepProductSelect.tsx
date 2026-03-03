
import React, { useState } from 'react';
import { Product } from '../types';
import { PackageCheck, ArrowRight, ShoppingBag, Plus, Search } from 'lucide-react';

interface Props {
  products: Product[];
  onSelect: (product: Product) => void;
}

const StepProductSelect: React.FC<Props> = ({ products, onSelect }) => {
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualDesc, setManualDesc] = useState('');

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName) return;
    const newProduct: Product = {
      id: `manual-${Date.now()}`,
      name: manualName,
      description: manualDesc || 'Custom product entry',
      category: 'Custom',
      visualContext: manualDesc || 'Standard product appearance',
      analysis: undefined // Manual entry has no deep analysis initially
    };
    onSelect(newProduct);
  };

  return (
    <div className="max-w-6xl mx-auto pt-8 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row justify-between items-end mb-10 pb-6 border-b border-surfaceHighlight">
        <div>
           <h2 className="text-3xl font-bold text-white mb-2">Select Product</h2>
           <p className="text-secondary">
             We found these products on your site. Select one to start the photoshoot.
           </p>
        </div>
        <button 
          onClick={() => setShowManualInput(!showManualInput)}
          className="mt-4 md:mt-0 px-5 py-2.5 bg-surfaceHighlight hover:bg-surfaceHighlight/80 border border-white/10 rounded-full text-sm text-white font-medium flex items-center gap-2 transition-all hover:border-primary/50"
        >
           <Plus size={16} /> Add Custom Product
        </button>
      </div>

      {showManualInput && (
        <form onSubmit={handleManualSubmit} className="mb-8 bg-surface p-6 rounded-2xl border border-primary/30 shadow-lg shadow-primary/5 animate-fade-in">
          <div className="flex justify-between items-center mb-4">
             <h3 className="text-lg font-semibold text-white">Add Manual Product</h3>
             <button type="button" onClick={() => setShowManualInput(false)} className="text-gray-500 hover:text-white">Close</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
             <div>
                <label className="text-xs text-gray-400 uppercase font-semibold mb-1 block">Product Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Red Running Shoes"
                  className="w-full bg-background border border-surfaceHighlight rounded-xl px-4 py-3 text-white focus:border-primary outline-none focus:ring-1 focus:ring-primary"
                  value={manualName}
                  onChange={e => setManualName(e.target.value)}
                  required
                />
             </div>
             <div>
                <label className="text-xs text-gray-400 uppercase font-semibold mb-1 block">Visual Description (Important)</label>
                <input 
                  type="text" 
                  placeholder="e.g. Red mesh, white sole, sporty look"
                  className="w-full bg-background border border-surfaceHighlight rounded-xl px-4 py-3 text-white focus:border-primary outline-none focus:ring-1 focus:ring-primary"
                  value={manualDesc}
                  onChange={e => setManualDesc(e.target.value)}
                  required
                />
             </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="px-6 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primaryHover shadow-lg shadow-primary/20">
              Use This Product
            </button>
          </div>
        </form>
      )}

      {products.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              onClick={() => onSelect(product)}
              className="group relative bg-surface hover:bg-surfaceHighlight/50 border border-surfaceHighlight rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 flex flex-col h-full"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-surfaceHighlight to-black rounded-xl border border-white/5 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary/30 transition-all">
                    <ShoppingBag size={22} />
                </div>
                <span className="text-xs font-semibold px-2 py-1 bg-white/5 rounded text-gray-500 uppercase tracking-wide">
                    {product.category}
                </span>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-3 group-hover:text-primary transition-colors line-clamp-2">
                {product.name}
              </h3>
              
              <p className="text-sm text-gray-400 line-clamp-3 mb-6 flex-1">
                {product.description}
              </p>
              
              <div className="pt-4 border-t border-white/5 flex items-center justify-between mt-auto">
                <span className="text-xs text-gray-500 font-mono">ID: {product.id}</span>
                <div className="flex items-center text-sm font-semibold text-primary opacity-0 group-hover:opacity-100 transform translate-x-[-10px] group-hover:translate-x-0 transition-all duration-300">
                    Upload Photos <ArrowRight size={16} className="ml-1" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
         <div className="flex flex-col items-center justify-center p-16 bg-surface/50 rounded-2xl border border-surfaceHighlight border-dashed">
            <PackageCheck size={48} className="text-gray-600 mb-4" />
            <p className="text-gray-400 text-lg font-medium">No products found automatically.</p>
            <p className="text-gray-500 text-sm mt-2 mb-6">Use the "Add Custom Product" button above.</p>
         </div>
      )}
    </div>
  );
};

export default StepProductSelect;
