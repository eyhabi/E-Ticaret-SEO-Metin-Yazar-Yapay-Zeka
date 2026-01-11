
import React from 'react';
import { SeoAnalysis } from '../types';

interface Props {
  result: SeoAnalysis;
}

const CharCount: React.FC<{ current: number; limit: number }> = ({ current, limit }) => {
  const isOver = current > limit;
  return (
    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${isOver ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'}`}>
      {current}/{limit}
    </span>
  );
};

const CopyButton: React.FC<{ text: string; label?: string; className?: string }> = ({ text, label, className }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button 
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md transition-all ${
        copied 
          ? 'bg-green-50 text-green-600 border border-green-200 shadow-sm' 
          : 'hover:bg-gray-100 text-gray-400 hover:text-indigo-600 border border-transparent'
      } ${className}`}
      title={label || "Kopyala"}
    >
      {copied ? (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
        </svg>
      )}
      {label && <span className="text-xs font-semibold">{copied ? 'Kopyalandı!' : label}</span>}
    </button>
  );
};

export const AnalysisResult: React.FC<Props> = ({ result }) => {
  const getAllText = () => {
    let text = `--- SEO ANALİZİ ---\n`;
    text += `SEO BAŞLIK: ${result.seoTitle}\n`;
    text += `META AÇIKLAMA: ${result.metaDescription}\n`;
    text += `ALT METİNLER: ${result.imageAltTexts.join(', ')}\n\n`;
    text += `--- ÜRÜN METNİ ---\n`;
    text += `H1 BAŞLIK: ${result.productText.h1Title}\n\n`;
    text += `${result.productText.bodyText}\n\n`;
    text += `ÖZELLİKLER & FAYDALAR:\n`;
    result.productText.bulletPoints.forEach(p => {
      text += `- ${p.feature}: ${p.benefit}\n`;
    });
    text += `\n--- PAZARLAMA KANCALARI ---\n`;
    text += `ACİLİYET: ${result.marketingHooks.scarcityUrgency}\n`;
    text += `PROBLEM/ÇÖZÜM: ${result.marketingHooks.problemSolution}\n`;
    text += `SOSYAL MEDYA: ${result.marketingHooks.socialMediaCopy}\n\n`;
    text += `--- İYİLEŞTİRME ÖNERİLERİ ---\n`;
    result.improvementSuggestions.forEach(s => {
      text += `• ${s}\n`;
    });
    return text;
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-8">
      {/* Global Actions */}
      <div className="flex justify-end px-2">
        <CopyButton 
          text={getAllText()} 
          label="Tüm Analizi Kopyala" 
          className="bg-white shadow-sm border-gray-200 py-2 px-4 rounded-xl"
        />
      </div>

      {/* SEO Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            SEO Optimizasyonu
          </h2>
        </div>
        <div className="p-6 space-y-6">
          <div className="relative group">
            <div className="flex justify-between items-center mb-1">
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">SEO Title</label>
                <CharCount current={result.seoTitle.length} limit={60} />
              </div>
              <CopyButton text={result.seoTitle} label="Kopyala" />
            </div>
            <p className="text-lg font-medium text-indigo-600 pr-10">{result.seoTitle}</p>
          </div>
          
          <div className="relative group">
            <div className="flex justify-between items-center mb-1">
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Meta Description</label>
                <CharCount current={result.metaDescription.length} limit={160} />
              </div>
              <CopyButton text={result.metaDescription} label="Kopyala" />
            </div>
            <p className="text-gray-600 leading-relaxed pr-10">{result.metaDescription}</p>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Image Alt Texts</label>
            <div className="flex flex-wrap gap-2">
              {result.imageAltTexts.map((tag, idx) => (
                <div key={idx} className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium border border-indigo-100 flex items-center gap-1 group">
                  <span>{tag}</span>
                  <CopyButton text={tag} className="!p-0.5 border-none bg-transparent" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Product Content Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Dönüşüm Odaklı Ürün Metni (FAB Model)
          </h2>
        </div>
        <div className="p-6 space-y-6">
          <div className="relative group">
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">H1 Başlığı</label>
              <CopyButton text={result.productText.h1Title} label="Kopyala" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 pr-10">{result.productText.h1Title}</h3>
          </div>

          <div className="relative group">
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tanıtım Metni</label>
              <CopyButton text={result.productText.bodyText} label="Kopyala" />
            </div>
            <p className="text-gray-700 leading-relaxed text-lg pr-10">{result.productText.bodyText}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {result.productText.bulletPoints.map((point, idx) => (
              <div key={idx} className="bg-gray-50 p-4 rounded-xl border border-gray-100 relative group">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-bold text-indigo-600 flex-grow pr-8">{point.feature}</span>
                  <CopyButton text={`${point.feature}: ${point.benefit}`} className="absolute top-2 right-2" />
                </div>
                <span className="text-sm text-gray-600 pr-8">{point.benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Improvement Suggestions */}
      <section className="bg-indigo-900 rounded-2xl shadow-xl p-8 text-white">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-indigo-500 p-2 rounded-lg">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold">Ürün ve Listeleme Geliştirme Önerileri</h2>
        </div>
        <div className="grid md:grid-cols-1 gap-4">
          {result.improvementSuggestions.map((suggestion, idx) => (
            <div key={idx} className="flex items-start gap-4 p-4 bg-white/10 rounded-xl border border-white/10 hover:bg-white/15 transition-colors">
              <div className="bg-indigo-400/30 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                {idx + 1}
              </div>
              <p className="text-indigo-50 leading-relaxed">{suggestion}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Marketing Hooks */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-red-100 rounded-lg text-red-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <CopyButton text={result.marketingHooks.scarcityUrgency} label="Kopyala" />
          </div>
          <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Aciliyet (Scarcity)</h4>
          <p className="font-medium text-gray-800 pr-6">{result.marketingHooks.scarcityUrgency}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-green-100 rounded-lg text-green-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <CopyButton text={result.marketingHooks.problemSolution} label="Kopyala" />
          </div>
          <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Problem / Çözüm</h4>
          <p className="font-medium text-gray-800 pr-6">{result.marketingHooks.problemSolution}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <CopyButton text={result.marketingHooks.socialMediaCopy} label="Kopyala" />
          </div>
          <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Sosyal Medya</h4>
          <p className="text-sm text-gray-800 whitespace-pre-line pr-6">{result.marketingHooks.socialMediaCopy}</p>
        </div>
      </section>
    </div>
  );
};
