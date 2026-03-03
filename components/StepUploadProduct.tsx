import React, { useState, useRef } from 'react';
import { Upload, X, Check, ArrowRight, ImagePlus } from 'lucide-react';
import { Product } from '../types';

interface Props {
  product: Product;
  onNext: (imageData: string) => void;
}

const StepUploadProduct: React.FC<Props> = ({ product, onNext }) => {
  const [image, setImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pt-12 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-white mb-3">Upload Product Photo</h2>
        <p className="text-gray-400">
          Upload a clear photo of <strong>{product.name}</strong>. 
          <br/>We will use this as the reference to place it in new environments.
        </p>
      </div>

      <div className="bg-surface border border-surfaceHighlight rounded-3xl p-8 shadow-2xl">
        {!image ? (
          <div 
            className="border-2 border-dashed border-surfaceHighlight rounded-2xl h-96 flex flex-col items-center justify-center cursor-pointer hover:bg-surfaceHighlight/20 hover:border-primary/50 transition-all group"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-20 h-20 bg-surfaceHighlight rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <ImagePlus size={32} className="text-gray-400 group-hover:text-primary transition-colors" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Click to upload or drag & drop</h3>
            <p className="text-gray-500 text-sm">Supports JPG, PNG (Max 10MB)</p>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange} 
            />
          </div>
        ) : (
          <div className="relative h-96 bg-black/50 rounded-2xl flex items-center justify-center border border-primary/30 overflow-hidden group">
            <img src={image} alt="Product" className="max-h-full max-w-full object-contain" />
            <button 
              onClick={() => setImage(null)}
              className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-red-500/80 text-white rounded-full backdrop-blur-md transition-colors"
            >
              <X size={20} />
            </button>
            <div className="absolute bottom-4 left-4 bg-green-500/20 border border-green-500/30 text-green-400 px-3 py-1.5 rounded-lg flex items-center gap-2 backdrop-blur-md">
              <Check size={14} /> Ready for Studio
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-end">
          <button
            disabled={!image}
            onClick={() => image && onNext(image)}
            className="px-8 py-4 bg-primary hover:bg-primaryHover disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed text-white text-lg font-bold rounded-xl transition-all flex items-center gap-3 shadow-lg shadow-primary/20"
          >
            Next: Configure Scene <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default StepUploadProduct;
