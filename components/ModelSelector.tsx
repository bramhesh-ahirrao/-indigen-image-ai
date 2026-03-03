
import React, { useRef } from 'react';
import { ModelAttributes } from '../types';
import { User, Users, UserCheck, Sparkles, Scissors, Shirt, Upload, ScanFace, X } from 'lucide-react';

interface Props {
  attributes: ModelAttributes;
  faceReferenceImage?: string;
  onChange: (attrs: ModelAttributes) => void;
  onFaceUpload: (base64: string | undefined) => void;
}

const ModelSelector: React.FC<Props> = ({ attributes, faceReferenceImage, onChange, onFaceUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const update = (key: keyof ModelAttributes, value: string) => {
    onChange({ ...attributes, [key]: value });
  };

  const handleFaceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => onFaceUpload(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const sections = [
    {
      title: 'Demographic',
      icon: Users,
      fields: [
        { label: 'Ethnicity', key: 'ethnicity', options: ['Indian', 'Asian', 'Black', 'Caucasian', 'Hispanic', 'Middle Eastern', 'Mixed'] },
        { label: 'Gender', key: 'gender', options: ['Female', 'Male', 'Non-Binary'] },
        { label: 'Age', key: 'age', options: ['Young Adult', 'Adult', 'Mature', 'Child'] },
      ]
    },
    {
      title: 'Detailed Appearance',
      icon: UserCheck,
      fields: [
        { label: 'Body Type', key: 'bodyType', options: ['Slim', 'Athletic', 'Curvy', 'Plus Size'] },
        { label: 'Hair Style', key: 'hairStyle', options: ['Long & Flowing', 'Short & Chic', 'Curly/Natural', 'Updo/Bun', 'Bald/Buzz'] },
        { label: 'Hair Color', key: 'hairColor', options: ['Black', 'Brunette', 'Blonde', 'Red', 'Silver'] },
      ]
    },
    {
      title: 'Skin & Makeup (Hyper-Real)',
      icon: Sparkles,
      fields: [
          { label: 'Skin Texture', key: 'skinTexture', options: ['Natural (Pores)', 'Dewy/Glass', 'Matte', 'Freckled', 'Bronze'] },
          { label: 'Makeup Look', key: 'makeupLook', options: ['No Makeup', 'Soft Glam', 'Bold Editorial', 'Avant-Garde'] }
      ]
    },
    {
      title: 'Fashion Styling',
      icon: Shirt,
      fields: [
        { label: 'Vibe', key: 'styling', options: ['Minimalist', 'Traditional', 'High Fashion', 'Streetwear', 'Business'] }
      ]
    }
  ];

  return (
    <div className="space-y-6">
      <div className="p-3 bg-gradient-to-r from-pink-900/40 to-purple-900/40 border border-pink-500/20 rounded-xl">
        <h3 className="text-xs font-bold text-pink-200 flex items-center gap-2 mb-1">
          <Sparkles size={12} /> Virtual Model Studio
        </h3>
        <p className="text-[10px] text-gray-400">
          Design your perfect AI model with hyper-realistic skin textures or upload a specific face.
        </p>
      </div>

      {/* FACE REFERENCE UPLOAD */}
      <div className="space-y-2">
           <label className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
              <ScanFace size={12} /> Face Identity (Optional)
           </label>
           
           {!faceReferenceImage ? (
               <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-24 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 hover:border-pink-500/50 transition-all group"
               >
                  <Upload size={20} className="text-gray-500 group-hover:text-pink-400 mb-2" />
                  <span className="text-[10px] text-gray-400">Upload Face Reference</span>
               </div>
           ) : (
               <div className="relative w-full h-32 rounded-xl overflow-hidden border border-pink-500/30">
                   <img src={faceReferenceImage} className="w-full h-full object-cover" />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end justify-center pb-2">
                       <span className="text-[10px] text-pink-300 font-bold">Identity Locked</span>
                   </div>
                   <button 
                       onClick={() => onFaceUpload(undefined)}
                       className="absolute top-2 right-2 p-1.5 bg-black/60 text-white rounded-full hover:bg-red-500"
                   >
                       <X size={12} />
                   </button>
               </div>
           )}
           <input type="file" ref={fileInputRef} className="hidden" onChange={handleFaceChange} accept="image/*"/>
      </div>

      {sections.map((section) => (
        <div key={section.title} className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
             <section.icon size={12} /> {section.title}
          </div>
          
          <div className="space-y-3">
            {section.fields.map((field) => (
              <div key={field.key}>
                <label className="text-[10px] text-gray-400 block mb-1.5">{field.label}</label>
                <div className="flex flex-wrap gap-1.5">
                  {field.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => update(field.key as keyof ModelAttributes, opt)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-medium border transition-all ${
                        // @ts-ignore
                        attributes[field.key] === opt 
                          ? 'bg-white text-black border-white shadow-sm' 
                          : 'bg-black/20 border-white/10 text-gray-400 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ModelSelector;
