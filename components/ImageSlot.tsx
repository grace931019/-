import React, { useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { fileToBase64 } from '../utils/imageUtils';

interface ImageSlotProps {
  image: string | null;
  onImageChange: (base64: string | null) => void;
  label?: string;
}

const ImageSlot: React.FC<ImageSlotProps> = ({ image, onImageChange, label = "參考圖片" }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Basic validation
      if (!file.type.startsWith('image/')) {
        alert('請上傳有效的圖片檔案');
        return;
      }
      try {
        const base64 = await fileToBase64(file);
        onImageChange(base64);
      } catch (err) {
        console.error("讀取檔案錯誤", err);
      }
    }
  };

  const clearImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    onImageChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="w-full h-full flex flex-col gap-2">
      {label && <label className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</label>}
      
      <div 
        onClick={() => inputRef.current?.click()}
        className={`
          relative flex-1 min-h-[300px] w-full rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden group
          ${image 
            ? 'border-primary/50 bg-slate-100 dark:bg-slate-900/50' 
            : 'border-slate-300 dark:border-slate-700 hover:border-primary hover:bg-slate-200 dark:hover:bg-slate-800/50 bg-slate-200/50 dark:bg-slate-900/30'}
        `}
      >
        <input 
          ref={inputRef}
          type="file" 
          accept="image/*" 
          className="hidden" 
          onChange={handleFileChange}
        />

        {image ? (
          <>
            <img 
              src={image} 
              alt="Reference" 
              className="w-full h-full object-contain p-2" 
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4">
              <span className="text-white font-medium">點擊更換圖片</span>
              <button 
                onClick={clearImage}
                className="p-2 bg-red-500/20 text-red-400 rounded-full hover:bg-red-500/40 border border-red-500/50 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-4 p-6 text-center">
             <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300 shadow-sm">
               <Upload className="w-8 h-8 text-primary" />
             </div>
             <div>
               <p className="text-lg font-semibold text-slate-700 dark:text-slate-300">上傳參考圖片</p>
               <p className="text-sm mt-1 text-slate-500 dark:text-slate-500">點擊瀏覽或將圖片拖曳至此</p>
               <p className="text-xs text-slate-400 dark:text-slate-600 mt-4">支援 JPG, PNG, WEBP</p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageSlot;