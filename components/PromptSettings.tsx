import React from 'react';
import { AnalysisSettings } from '../types';

interface Props {
  settings: AnalysisSettings;
  onChange: (settings: AnalysisSettings) => void;
}

const TONE_SUGGESTIONS: Record<AnalysisSettings['tone'], string[]> = {
  professional: [
    "Teknik özelliklere ve verimliliğe odaklan",
    "Kurumsal güvenilirlik ve garanti süreçlerini vurgula",
    "Sektör standartlarına uygunluğu belirt"
  ],
  persuasive: [
    "Kullanıcının yaşayacağı değişimi anlat",
    "FOMO (Kaçırma Korkusu) elementleri ekle",
    "Fiyat/Performans avantajını vurgula"
  ],
  luxury: [
    "Üstün işçilik ve malzeme kalitesini öne çıkar",
    "Ayrıcalıklı ve prestijli bir yaşam tarzı sun",
    "Duyusal betimlemeler kullan (dokunma, görme)"
  ],
  playful: [
    "Esprili ve samimi bir dil kullan",
    "Emoji kullanımı ve enerjik tonlama yap",
    "Genç ve dinamik kitleye hitap et"
  ],
  minimalist: [
    "Sadece en temel faydaya odaklan",
    "Karmaşık terimlerden kaçın",
    "Az kelime ile net mesaj ver"
  ]
};

const CharCounter: React.FC<{ current: number; max: number }> = ({ current, max }) => (
  <span className={`text-xs ${current > max ? 'text-red-500 font-bold' : 'text-gray-400'}`}>
    {current}/{max}
  </span>
);

export const PromptSettings: React.FC<Props> = ({ settings, onChange }) => {
  const suggestions = TONE_SUGGESTIONS[settings.tone] || [];

  const handleSuggestionClick = (suggestion: string) => {
    const current = settings.specificFocus;
    // Append if implies adding to existing text, ensuring no duplicates if simple check
    const newValue = current 
      ? (current.includes(suggestion) ? current : `${current}, ${suggestion}`)
      : suggestion;
    onChange({ ...settings, specificFocus: newValue });
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm max-w-2xl mx-auto w-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-gray-800">
          <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          <h3 className="font-bold">Analiz ve Yazım Ayarları</h3>
        </div>
        
        {/* Output Constraints Legend */}
        <div className="hidden sm:flex flex-col items-end text-[10px] text-gray-400 leading-tight">
          <span>Hedef: SEO Başlık (max 60)</span>
          <span>Hedef: Meta Açıklama (max 160)</span>
        </div>
      </div>

      <div className="space-y-6">
        {/* Tone Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Yazım Tonu</label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {(Object.keys(TONE_SUGGESTIONS) as Array<keyof typeof TONE_SUGGESTIONS>).map((t) => (
              <button
                key={t}
                onClick={() => onChange({ ...settings, tone: t })}
                className={`px-2 py-2 text-xs font-medium rounded-lg border transition-all ${
                  settings.tone === t 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                    : 'bg-white border-gray-200 text-gray-600 hover:border-indigo-300'
                }`}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Target Audience */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-gray-700">Hedef Kitle</label>
              <CharCounter current={settings.targetAudience.length} max={100} />
            </div>
            <input 
              type="text" 
              placeholder="Örn: Genç anneler, Sporcular..."
              className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              value={settings.targetAudience}
              onChange={(e) => onChange({ ...settings, targetAudience: e.target.value })}
              maxLength={150}
            />
          </div>

          {/* Specific Focus */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-gray-700">Vurgulanacak Nokta</label>
              <CharCounter current={settings.specificFocus.length} max={200} />
            </div>
            <input 
              type="text" 
              placeholder="Örn: Su geçirmezlik, El yapımı..."
              className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              value={settings.specificFocus}
              onChange={(e) => onChange({ ...settings, specificFocus: e.target.value })}
              maxLength={250}
            />
            
            {/* Dynamic Suggestions */}
            {suggestions.length > 0 && (
              <div className="mt-3">
                <p className="text-xs text-indigo-400 font-medium mb-2">
                  {settings.tone.charAt(0).toUpperCase() + settings.tone.slice(1)} tonu için öneriler:
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSuggestionClick(s)}
                      className="text-[10px] px-2 py-1 bg-indigo-50 text-indigo-600 rounded-md border border-indigo-100 hover:bg-indigo-100 transition-colors text-left"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};