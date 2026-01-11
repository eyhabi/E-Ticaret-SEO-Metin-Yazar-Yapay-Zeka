
import { GoogleGenAI, Type } from "@google/genai";
import { SeoAnalysis, AnalysisSettings } from "../types";

const tonePrompts = {
  professional: "Profesyonel, güven veren ve kurumsal bir dil kullan.",
  persuasive: "Son derece ikna edici, satış odaklı ve harekete geçiren (CTA) bir dil kullan.",
  luxury: "Seçkin, lüks ve prestijli hissettiren, kaliteye odaklanan bir dil kullan.",
  playful: "Eğlenceli, samimi, genç ve enerjik bir dil kullan.",
  minimalist: "Sade, öz ve modern bir dil kullan. Az kelimeyle çok şey anlat."
};

export const analyzeProductImage = async (base64Image: string, settings: AnalysisSettings): Promise<SeoAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const imageData = base64Image.split(',')[1];
  const mimeType = base64Image.split(';')[0].split(':')[1];

  const toneInstruction = tonePrompts[settings.tone];
  const focusInstruction = settings.specificFocus ? `Özellikle şu noktalara odaklan: ${settings.specificFocus}.` : "";
  const audienceInstruction = settings.targetAudience ? `Hedef kitle: ${settings.targetAudience}.` : "";

  const systemInstruction = `Sen dünyanın en iyi E-Ticaret SEO Uzmanı ve Kıdemli Satış Metni Yazarısın. 
Görsel okuma yeteneğin kusursuz. Görevin, yüklenen ürün fotoğrafını analiz etmek ve yüksek dönüşüm oranlı, SEO uyumlu içerik üretmektir.
Ayrıca, ürünün pazarlanabilirliğini artırmak için somut geliştirme önerileri sunmalısın.
Çıktı dili tamamen Türkçe olmalıdır.
Üslup: ${toneInstruction}
${audienceInstruction}
${focusInstruction}
Tüm alanları eksiksiz doldur. JSON formatında yanıt ver.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              data: imageData,
              mimeType: mimeType
            }
          },
          {
            text: `Bu ürünü analiz et ve şu formatta bir SEO raporu sun:
            {
              "seoTitle": "SEO Başlığı (Örn: Marka X | Ürün Adı | Anahtar Kelime)",
              "metaDescription": "Meta Açıklama (Max 160 karakter)",
              "imageAltTexts": ["Alt Metin 1", "Alt Metin 2", "Alt Metin 3"],
              "productText": {
                "h1Title": "H1 Başlığı",
                "bodyText": "Dönüşüm odaklı ürün tanıtım metni",
                "bulletPoints": [
                  {"feature": "Teknik Özellik", "benefit": "Kullanıcıya Faydası"}
                ]
              },
              "marketingHooks": {
                "scarcityUrgency": "Aciliyet Mesajı",
                "problemSolution": "Problem-Çözüm Yaklaşımı",
                "socialMediaCopy": "Sosyal Medya Paylaşım Metni"
              },
              "improvementSuggestions": ["Öneri 1", "Öneri 2", "Öneri 3"]
            }`
          }
        ]
      },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            seoTitle: { type: Type.STRING },
            metaDescription: { type: Type.STRING },
            imageAltTexts: { type: Type.ARRAY, items: { type: Type.STRING } },
            productText: {
              type: Type.OBJECT,
              properties: {
                h1Title: { type: Type.STRING },
                bodyText: { type: Type.STRING },
                bulletPoints: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      feature: { type: Type.STRING },
                      benefit: { type: Type.STRING }
                    },
                    required: ["feature", "benefit"]
                  }
                }
              },
              required: ["h1Title", "bodyText", "bulletPoints"]
            },
            marketingHooks: {
              type: Type.OBJECT,
              properties: {
                scarcityUrgency: { type: Type.STRING },
                problemSolution: { type: Type.STRING },
                socialMediaCopy: { type: Type.STRING }
              },
              required: ["scarcityUrgency", "problemSolution", "socialMediaCopy"]
            },
            improvementSuggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["seoTitle", "metaDescription", "imageAltTexts", "productText", "marketingHooks", "improvementSuggestions"]
        }
      }
    });

    return JSON.parse(response.text) as SeoAnalysis;
  } catch (error: any) {
    console.error("Gemini error:", error);
    throw error;
  }
};
