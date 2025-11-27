import React from 'react';
import { Sparkles } from 'lucide-react';

interface PromptInputProps {
  value: string;
  onChange: (val: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

const PromptInput: React.FC<PromptInputProps> = ({ value, onChange, onGenerate, isLoading }) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      onGenerate();
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <Sparkles size={16} className="text-yellow-500 dark:text-yellow-400" />
          圖片描述 (提示詞)
        </label>
        <span className="text-xs text-slate-500 dark:text-slate-600">按 Ctrl + Enter 快速生成</span>
      </div>
      <div className="relative group">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="描述您想要生成的圖片內容... 例如：一隻在霓虹燈光下的未來感機械貓"
          className="w-full h-32 bg-white dark:bg-surface border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-primary focus:border-transparent resize-none transition-all outline-none shadow-sm"
          disabled={isLoading}
        />
        <div className="absolute bottom-3 right-3 text-xs text-slate-400 dark:text-slate-600 pointer-events-none">
          {value.length} 字
        </div>
      </div>
    </div>
  );
};

export default PromptInput;