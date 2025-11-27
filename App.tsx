import React, { useState, useEffect } from 'react';
import { 
  Layers, Wand2, Download, AlertCircle, Trash2, Layout, Sparkles, MonitorPlay,
  UserCircle2, Gamepad2, ShoppingBag, Sticker, Smartphone, Box, 
  Ban, Camera, Palette, Grid3x3, Cpu, Zap, Image as ImageIcon, Smile, Monitor, PenTool,
  CheckCircle2, X, Sun, Moon
} from 'lucide-react';
import ImageSlot from './components/ImageSlot';
import PromptInput from './components/PromptInput';
import Button from './components/Button';
import { generateImageContent } from './services/geminiService';
import { downloadImage } from './utils/imageUtils';
import { StylePreset } from './types';

// Scenario Definition
interface ScenarioOption {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
  promptSuffix: string;
}

const SCENARIO_OPTIONS: ScenarioOption[] = [
  { 
    id: 'general', 
    label: '通用創作', 
    icon: <Zap size={20} />,
    description: '無特殊限制',
    promptSuffix: '' 
  },
  { 
    id: 'avatar', 
    label: '社群頭像', 
    icon: <UserCircle2 size={20} />,
    description: '面部特寫與構圖',
    promptSuffix: ', headshot, centered composition, expressive face, clean background, suitable for profile picture, high quality' 
  },
  { 
    id: 'game-char', 
    label: '遊戲角色', 
    icon: <Gamepad2 size={20} />,
    description: '全身動態設定',
    promptSuffix: ', full body character design, dynamic pose, concept art, character sheet style, fantasy or sci-fi elements' 
  },
  { 
    id: 'product', 
    label: '商品展示', 
    icon: <ShoppingBag size={20} />,
    description: '專業攝影棚光線',
    promptSuffix: ', professional product photography, studio lighting, high quality, commercial look, clean composition, advertising standard' 
  },
  { 
    id: 'sticker', 
    label: '貼圖/表情', 
    icon: <Sticker size={20} />,
    description: '去背白底誇張風',
    promptSuffix: ', sticker art, die-cut, white background, strong emotions, vector style, bold outlines, cute and expressive' 
  },
  { 
    id: 'wallpaper', 
    label: '手機桌布', 
    icon: <Smartphone size={20} />,
    description: '9:16 垂直構圖',
    promptSuffix: ', vertical aspect ratio, aesthetic background, high detail, atmospheric, suitable for phone wallpaper, cinematic' 
  },
  { 
    id: 'desktop-wallpaper', 
    label: '電腦桌布', 
    icon: <Monitor size={20} />,
    description: '16:9 寬螢幕',
    promptSuffix: ', 16:9 aspect ratio, desktop wallpaper, 4k resolution, wide shot, detailed environment, cinematic lighting' 
  },
  { 
    id: 'isometric', 
    label: '3D 微縮', 
    icon: <Box size={20} />,
    description: '可愛等距視角',
    promptSuffix: ', isometric view, 3d diorama, cute, detailed, miniature world, clay render style' 
  },
];

// Style Presets Configuration with Icons
interface VisualStylePreset extends StylePreset {
  icon: React.ReactNode;
}

const STYLE_PRESETS: VisualStylePreset[] = [
  { id: 'none', label: '無風格', icon: <Ban size={18} />, promptSuffix: '' },
  { id: 'toy-figure', label: '公仔造型', icon: <Smile size={18} />, promptSuffix: ', blind box toy style, pop mart style, vinyl toy, cute figurine, 3d render, smooth plastic texture, chibi proportion, soft studio lighting' },
  { id: 'anime', label: '日系動漫', icon: <Sparkles size={18} />, promptSuffix: ', anime style, vibrant colors, detailed line art, studio ghibli inspired' },
  { id: 'cartoon', label: '卡通風格', icon: <PenTool size={18} />, promptSuffix: ', cartoon style, vibrant colors, clean lines, flat shading, 2d illustration, vector art style' },
  { id: 'photorealistic', label: '寫實照片', icon: <Camera size={18} />, promptSuffix: ', 8k resolution, photorealistic, cinematic lighting, highly detailed, dslr photography' },
  { id: '3d-render', label: '3D 渲染', icon: <Box size={18} />, promptSuffix: ', 3d render, unreal engine 5, octane render, modern cgi' },
  { id: 'cyberpunk', label: '賽博龐克', icon: <Cpu size={18} />, promptSuffix: ', cyberpunk aesthetic, neon lights, high tech, dark atmosphere, futuristic' },
  { id: 'oil-painting', label: '油畫藝術', icon: <Palette size={18} />, promptSuffix: ', oil painting style, textured brushstrokes, classical art, impasto' },
  { id: 'pixel-art', label: '像素風格', icon: <Grid3x3 size={18} />, promptSuffix: ', pixel art, 8-bit, retro game style, sharp focus, grid aligned' },
];

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string>('none');
  const [selectedScenario, setSelectedScenario] = useState<string>('general');
  const [showToast, setShowToast] = useState<boolean>(false);
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true;
  });

  // Apply Theme
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Auto-dismiss toast after 3 seconds
  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => {
        setShowToast(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  const handleGenerate = async () => {
    if (!prompt.trim() && !referenceImage) {
      setError("請輸入提示詞或上傳參考圖片。");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    setShowToast(false);

    try {
      const style = STYLE_PRESETS.find(s => s.id === selectedStyle);
      const scenario = SCENARIO_OPTIONS.find(s => s.id === selectedScenario);
      
      let constructedPrompt = prompt.trim();
      if (scenario && scenario.promptSuffix) constructedPrompt += ` ${scenario.promptSuffix}`;
      if (style && style.promptSuffix) constructedPrompt += ` ${style.promptSuffix}`;
      
      const response = await generateImageContent({
        prompt: constructedPrompt,
        referenceImageBase64: referenceImage || undefined,
        stylePreset: style?.label,
      });

      setGeneratedImage(response.imageUrl);
      setShowToast(true); // Trigger success toast
    } catch (err: any) {
      setError(err.message || "發生錯誤，請重試。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const timestamp = new Date().getTime();
      downloadImage(generatedImage, `nexgen-avatar-${timestamp}.png`);
    }
  };

  const handleClearAll = () => {
    setPrompt('');
    setReferenceImage(null);
    setGeneratedImage(null);
    setError(null);
    setShowToast(false);
  };

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  return (
    <div className="min-h-screen flex flex-col items-center bg-slate-50 dark:bg-dark text-slate-800 dark:text-slate-200 transition-colors duration-300">
      
      {/* Header */}
      <header className="w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-dark/80 backdrop-blur-md sticky top-0 z-50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center shadow-md">
               <Layers className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">NexGen <span className="text-primary font-normal">虛擬形象工坊</span></h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={isDarkMode ? "切換至淺色模式" : "切換至深色模式"}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <a href="#" className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-white transition-colors">藝廊</a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto p-4 md:p-6 flex flex-col gap-8 relative">
        
        {/* Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full flex-1">
          
          {/* LEFT: Controls & Input (Narrower: col-span-4) */}
          <div className="lg:col-span-4 flex flex-col gap-6 order-2 lg:order-1">
            
            {/* Scenario Selector */}
            <div className="flex flex-col gap-3">
              <label className="text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <MonitorPlay size={16} className="text-secondary" /> 
                <span className="text-slate-900 dark:text-slate-200">第一步：選擇應用場景</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {SCENARIO_OPTIONS.map((scenario) => {
                  const isActive = selectedScenario === scenario.id;
                  return (
                    <button
                      key={scenario.id}
                      onClick={() => setSelectedScenario(scenario.id)}
                      className={`
                        relative flex flex-col items-start p-3 rounded-xl border transition-all duration-200 text-left group shadow-sm
                        ${isActive 
                          ? 'bg-secondary/10 border-secondary shadow-[0_0_10px_rgba(168,85,247,0.15)]' 
                          : 'bg-white dark:bg-surface border-slate-200 dark:border-slate-700 hover:border-secondary/50 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}
                      `}
                    >
                      <div className={`
                        p-2 rounded-lg mb-2 transition-colors
                        ${isActive ? 'bg-secondary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:text-secondary dark:group-hover:text-slate-300'}
                      `}>
                        {scenario.icon}
                      </div>
                      <div className={`font-semibold text-sm ${isActive ? 'text-secondary dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                        {scenario.label}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-500 mt-1 leading-tight">
                        {scenario.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Styles Selector */}
            <div className="flex flex-col gap-3">
              <label className="text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2">
                 <Wand2 size={16} className="text-primary" /> 
                 <span className="text-slate-900 dark:text-slate-200">第二步：選擇藝術風格</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {STYLE_PRESETS.map((style) => {
                  const isActive = selectedStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style.id)}
                      className={`
                        flex flex-col items-center justify-center p-2 rounded-xl border transition-all duration-200 gap-1.5 h-20 shadow-sm
                        ${isActive 
                          ? 'bg-primary/10 border-primary text-primary shadow-[0_0_10px_rgba(99,102,241,0.15)]' 
                          : 'bg-white dark:bg-surface border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-primary/50 dark:hover:border-slate-500 hover:text-primary dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'}
                      `}
                    >
                      <div className={`${isActive ? 'scale-110' : ''} transition-transform duration-200`}>
                        {style.icon}
                      </div>
                      <span className="text-xs font-medium text-center">{style.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="w-full h-px bg-slate-200 dark:bg-slate-800 my-1"></div>

            {/* Prompt Input */}
            <PromptInput 
              value={prompt} 
              onChange={setPrompt} 
              onGenerate={handleGenerate}
              isLoading={isLoading}
            />

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <Button 
                onClick={handleGenerate} 
                className="flex-1" 
                isLoading={isLoading}
                icon={<Wand2 size={20} />}
              >
                開始生成
              </Button>
              <Button 
                variant="danger" 
                onClick={handleClearAll}
                className="px-3"
                title="清除所有內容"
                disabled={isLoading}
              >
                <Trash2 size={20} />
              </Button>
            </div>
          </div>

          {/* RIGHT: Visual Workspace (Wider: col-span-8) */}
          <div className="lg:col-span-8 flex flex-col gap-6 order-1 lg:order-2">
            
            {/* Side-by-Side Image Area */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full min-h-[500px]">
              
              {/* Left: Input Slot */}
              <div className="flex flex-col bg-white dark:bg-surface rounded-2xl p-1 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden h-full transition-colors duration-300">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50">
                  <h3 className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2 text-sm">
                    <ImageIcon size={16} /> 圖片放置位置 (參考圖)
                  </h3>
                  <span className="text-[10px] text-slate-500 bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-full border border-slate-300 dark:border-slate-700">可選填</span>
                </div>
                <div className="flex-1 p-4 bg-slate-100 dark:bg-dark/50 transition-colors duration-300">
                  <ImageSlot 
                      image={referenceImage} 
                      onImageChange={setReferenceImage} 
                      label=""
                    />
                </div>
              </div>

              {/* Right: Output Slot */}
              <div className="flex flex-col bg-white dark:bg-surface rounded-2xl p-1 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden relative h-full transition-colors duration-300">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50">
                  <h3 className="font-medium text-primary flex items-center gap-2 text-sm">
                    <Sparkles size={16} /> 生成結果
                  </h3>
                  {generatedImage && (
                    <span className="text-[10px] text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20 px-2 py-0.5 rounded-full border border-green-200 dark:border-green-900/50">完成</span>
                  )}
                </div>
                
                <div className="flex-1 p-4 bg-slate-100 dark:bg-dark/50 flex items-center justify-center relative transition-colors duration-300">
                  {isLoading ? (
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 border-4 border-slate-300 dark:border-slate-700 border-t-primary rounded-full animate-spin"></div>
                      <p className="text-slate-500 dark:text-slate-400 animate-pulse text-sm">AI 正在繪製夢想藍圖...</p>
                    </div>
                  ) : generatedImage ? (
                    <div className="relative w-full h-full group flex items-center justify-center">
                      <img 
                        src={generatedImage} 
                        alt="Generated" 
                        className="max-w-full max-h-full object-contain rounded-lg shadow-sm" 
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Button onClick={handleDownload} icon={<Download size={20}/>}>
                            下載圖片
                          </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-slate-500 dark:text-slate-600 flex flex-col items-center gap-3">
                      <div className="w-20 h-20 rounded-2xl bg-slate-200 dark:bg-slate-800/50 border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center">
                          <Wand2 className="text-slate-400 dark:text-slate-700" size={32} />
                      </div>
                      <p>選擇場景與風格，開始創作</p>
                    </div>
                  )}
                </div>
              </div>

            </div>

             {/* Tips Section */}
             <div className="bg-gradient-to-r from-white to-slate-100 dark:from-surface dark:to-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex gap-4 items-start shadow-sm transition-colors duration-300">
              <div className="p-2 bg-yellow-500/10 rounded-lg shrink-0">
                <AlertCircle size={20} className="text-yellow-600 dark:text-yellow-500" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-300 mb-1">💡 創作小撇步</h4>
                <p className="text-xs text-slate-600 dark:text-slate-500 leading-relaxed">
                  將圖片並排顯示，方便您比較原圖與生成結果。若您使用「圖片放置位置」，AI 會參考左側圖片的構圖與顏色，並在右側生成新的影像。嘗試在提示詞中加入詳細的顏色或材質描述，效果會更好！
                </p>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200 dark:border-slate-800 py-6 mt-8 bg-slate-50 dark:bg-dark transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-slate-500 dark:text-slate-500 text-sm">
           <p>© 2024 NexGen Studio. Powered by Google Gemini.</p>
        </div>
      </footer>

      {/* Toast Notification */}
      <div 
        className={`
          fixed bottom-8 right-8 z-[100] transition-all duration-500 transform 
          ${showToast ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-10 opacity-0 scale-95 pointer-events-none'}
        `}
      >
        <div className="bg-white dark:bg-slate-800 border border-green-500/30 text-slate-800 dark:text-white pl-4 pr-12 py-4 rounded-2xl shadow-2xl flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute inset-0 bg-green-500/10 opacity-50 group-hover:opacity-100 transition-opacity"></div>
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-green-400 to-emerald-600"></div>
          
          <div className="relative p-2 bg-green-500/20 rounded-full text-green-600 dark:text-green-400">
             <CheckCircle2 size={24} strokeWidth={2.5} />
          </div>
          
          <div className="relative">
            <h4 className="font-bold text-base text-slate-800 dark:text-white">生成完成！</h4>
            <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5">您的圖片已準備好下載</p>
          </div>
          
          <button 
            onClick={() => setShowToast(false)} 
            className="absolute top-2 right-2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700/50 rounded-full transition-colors"
          >
            <X size={14}/>
          </button>
        </div>
      </div>

    </div>
  );
};

export default App;