
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { ImageUploader } from './components/ImageUploader';
import { AnalysisResult } from './components/AnalysisResult';
import { PromptSettings } from './components/PromptSettings';
import { analyzeProductImage } from './services/geminiService';
import { AppState, AnalysisSettings } from './types';

const STORAGE_KEY = 'seo_copywriter_settings';

function App() {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const initialSettings = saved ? JSON.parse(saved) : {
      tone: 'persuasive',
      targetAudience: '',
      specificFocus: ''
    };
    
    return {
      image: null,
      loading: false,
      result: null,
      error: null,
      settings: initialSettings
    };
  });

  const [showSettings, setShowSettings] = useState(false);

  // Persistence effect
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.settings));
  }, [state.settings]);

  const handleImageSelect = (base64: string) => {
    setState(prev => ({ ...prev, image: base64, result: null, error: null }));
  };

  const handleSettingsChange = (newSettings: AnalysisSettings) => {
    setState(prev => ({ ...prev, settings: newSettings }));
  };

  const handleAnalyze = async () => {
    if (!state.image) return;
    
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const result = await analyzeProductImage(state.image!, state.settings);
      setState(prev => ({ ...prev, result, loading: false }));
      
      setTimeout(() => {
        const resultSection = document.getElementById('result-section');
        if (resultSection) {
          window.scrollTo({ 
            top: resultSection.offsetTop - 80, 
            behavior: 'smooth' 
          });
        }
      }, 100);
    } catch (err: any) {
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: err instanceof Error ? err.message : 'Analiz sırasında bir hata oluştu.' 
      }));
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <section id="seo-araci" className="scroll-mt-24">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
              Fotoğrafı Yükle, <span className="text-indigo-600">Satış Metnini Al.</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Yapay zeka ile ürün fotoğraflarınızı analiz edin, profesyonel SEO ve satış odaklı metinler oluşturun.
            </p>
          </div>

          {/* Action Area */}
          <div className="space-y-8 mb-16">
            <ImageUploader 
              currentImage={state.image} 
              onImageSelect={handleImageSelect} 
            />

            {state.image && !state.result && (
              <div className="max-w-2xl mx-auto space-y-6">
                <div className="flex justify-center">
                  <button 
                    onClick={() => setShowSettings(!showSettings)}
                    className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                  >
                    <svg className={`w-4 h-4 transition-transform ${showSettings ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                    {showSettings ? 'Ayarları Gizle' : 'Yazım Ayarlarını Düzenle'}
                  </button>
                </div>

                {showSettings && (
                  <div className="animate-in fade-in slide-in-from-top-4 duration-300">
                    <PromptSettings 
                      settings={state.settings} 
                      onChange={handleSettingsChange} 
                    />
                  </div>
                )}

                <div className="flex justify-center pt-4">
                  <button
                    onClick={handleAnalyze}
                    disabled={state.loading}
                    className={`
                      px-12 py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg shadow-xl shadow-indigo-200 
                      transition-all flex items-center gap-3 active:scale-95
                      ${state.loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-indigo-700 hover:-translate-y-1'}
                    `}
                  >
                    {state.loading ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Analiz Ediliyor...
                      </>
                    ) : (
                      <>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        Analiz Et ve Metin Üret
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Error State */}
          {state.error && (
            <div className="max-w-2xl mx-auto mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700">
              <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p>{state.error}</p>
            </div>
          )}

          {/* Results Section */}
          {state.result && (
            <div id="result-section" className="animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="flex items-center gap-4 mb-8">
                <div className="h-px flex-grow bg-gray-200"></div>
                <span className="text-gray-400 font-medium uppercase tracking-widest text-xs">Yapay Zeka Analizi Tamamlandı</span>
                <div className="h-px flex-grow bg-gray-200"></div>
              </div>
              <AnalysisResult result={state.result} />
              
              <div className="mt-12 text-center pb-12">
                <button 
                  onClick={() => {
                    setState(prev => ({ ...prev, image: null, result: null, error: null }));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-indigo-600 font-semibold hover:text-indigo-800 transition-colors flex items-center gap-2 mx-auto"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Yeni Analiz Başlat
                </button>
              </div>
            </div>
          )}
        </section>

        {/* How It Works Section */}
        <section id="nasil-calisir" className="mt-24 pt-12 border-t border-gray-200 scroll-mt-24">
          <div className="text-center mb-10">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Nasıl Çalışır?</h3>
            <p className="text-gray-500 text-sm max-w-xl mx-auto">
              Üç adımda ürün görsellerinizi arama motorlarına ve dönüşüme hazır satış metinlerine dönüştürün.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-sm flex items-center justify-center mb-4">
                1
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Fotoğrafı Yükleyin</h4>
              <p className="text-gray-500 text-sm">
                Ürününüzün fotoğrafını sürükleyip bırakın veya cihazınızdan JPG, PNG ya da WEBP formatında seçin.
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-sm flex items-center justify-center mb-4">
                2
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Yazım Ayarlarını Seçin</h4>
              <p className="text-gray-500 text-sm">
                Markanıza uygun tonu (ikna edici, lüks, profesyonel vb.), hedef kitleyi ve öne çıkacak noktaları belirleyin.
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-sm flex items-center justify-center mb-4">
                3
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Metinleri Kopyalayın</h4>
              <p className="text-gray-500 text-sm">
                SEO başlığı, meta açıklama, FAB ürün metni ve sosyal medya kancalarını tek tıkla mağazanıza aktarın.
              </p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="ozellikler" className="mt-20 pt-12 border-t border-gray-200 scroll-mt-24">
          <div className="text-center mb-10">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Özellikler</h3>
            <p className="text-gray-500 text-sm max-w-xl mx-auto">
              Görsel analizden satış psikolojisine kadar e-ticaret dönüşümlerini artıran araçlar.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="w-12 h-12 bg-white rounded-xl shadow-md flex items-center justify-center mx-auto mb-4 text-indigo-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h4 className="font-bold mb-2">Görsel Analiz</h4>
              <p className="text-gray-500 text-sm">Ürün fotoğrafını piksel seviyesinde tarar ve tüm özellikleri listeler.</p>
            </div>
            <div className="p-6">
              <div className="w-12 h-12 bg-white rounded-xl shadow-md flex items-center justify-center mx-auto mb-4 text-indigo-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h4 className="font-bold mb-2">Satış Psikolojisi</h4>
              <p className="text-gray-500 text-sm">FAB modeli ve ikna edici kancalarla ziyaretçiyi alıcıya dönüştürür.</p>
            </div>
            <div className="p-6">
              <div className="w-12 h-12 bg-white rounded-xl shadow-md flex items-center justify-center mx-auto mb-4 text-indigo-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h4 className="font-bold mb-2">SEO Uyumu</h4>
              <p className="text-gray-500 text-sm">Arama motorlarının sevdiği anahtar kelime yoğunluğunu optimize eder.</p>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

export default App;
