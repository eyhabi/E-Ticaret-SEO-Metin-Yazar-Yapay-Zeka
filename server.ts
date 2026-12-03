import express from "express";
import type { Request, Response, NextFunction } from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, Type } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";
import type { AnalysisSettings, SeoAnalysis } from "./types";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-4-hydrogen";

const TONE_PROMPTS: Record<AnalysisSettings["tone"], string> = {
  professional: "Profesyonel, güven veren ve kurumsal bir dil kullan.",
  persuasive: "Son derece ikna edici, satış odaklı ve harekete geçiren (CTA) bir dil kullan.",
  luxury: "Seçkin, lüks ve prestijli hissettiren, kaliteye odaklanan bir dil kullan.",
  playful: "Eğlenceli, samimi, genç ve enerjik bir dil kullan.",
  minimalist: "Sade, öz ve modern bir dil kullan. Az kelimeyle çok şey anlat.",
};

const VALID_TONES = new Set<string>(Object.keys(TONE_PROMPTS));
const DATA_URL_REGEX = /^data:(image\/(?:png|jpeg|jpg|webp|gif|heic|heif));base64,([A-Za-z0-9+/=\s]+)$/i;
const MAX_BASE64_LENGTH = 15 * 1024 * 1024; // ~11MB raw image limit

let cachedClient: { apiKey: string; ai: GoogleGenAI } | null = null;

function getGeminiClient(): GoogleGenAI {
  const rawKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  const apiKey = rawKey?.trim();
  if (!apiKey || apiKey === "PLACEHOLDER_API_KEY") {
    throw Object.assign(
      new Error("Sunucu yapılandırmasında geçerli bir GEMINI_API_KEY bulunamadı. Lütfen Environment Variables / Settings > Secrets panelinden API anahtarınızı ekleyin."),
      { statusCode: 500 }
    );
  }

  if (!cachedClient || cachedClient.apiKey !== apiKey) {
    cachedClient = {
      apiKey,
      ai: new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      }),
    };
  }

  return cachedClient.ai;
}

function parseAnalyzeBody(body: unknown): {
  mimeType: string;
  imageData: string;
  settings: AnalysisSettings;
} {
  if (!body || typeof body !== "object") {
    throw Object.assign(new Error("Geçersiz istek gövdesi."), { statusCode: 400 });
  }

  const { base64Image, settings } = body as {
    base64Image?: unknown;
    settings?: unknown;
  };

  if (typeof base64Image !== "string" || base64Image.length === 0) {
    throw Object.assign(new Error("Ürün görseli gereklidir."), { statusCode: 400 });
  }

  if (base64Image.length > MAX_BASE64_LENGTH) {
    throw Object.assign(new Error("Görsel boyutu çok büyük (maksimum 10MB)."), { statusCode: 413 });
  }

  const match = DATA_URL_REGEX.exec(base64Image);
  if (!match) {
    throw Object.assign(
      new Error("Desteklenmeyen görsel formatı. Lütfen JPG, PNG veya WEBP formatında bir görsel yükleyin."),
      { statusCode: 400 }
    );
  }

  const rawMimeType = match[1].toLowerCase();
  const mimeType = rawMimeType === "image/jpg" ? "image/jpeg" : rawMimeType;
  const imageData = match[2].replace(/\s+/g, "");

  if (!settings || typeof settings !== "object") {
    throw Object.assign(new Error("Analiz ayarları gereklidir."), { statusCode: 400 });
  }

  const rawSettings = settings as Record<string, unknown>;
  const tone = rawSettings.tone;
  if (typeof tone !== "string" || !VALID_TONES.has(tone)) {
    throw Object.assign(new Error("Geçersiz yazım tonu seçimi."), { statusCode: 400 });
  }

  const targetAudience =
    typeof rawSettings.targetAudience === "string"
      ? rawSettings.targetAudience.trim().slice(0, 150)
      : "";

  const specificFocus =
    typeof rawSettings.specificFocus === "string"
      ? rawSettings.specificFocus.trim().slice(0, 250)
      : "";

  return {
    mimeType,
    imageData,
    settings: {
      tone: tone as AnalysisSettings["tone"],
      targetAudience,
      specificFocus,
    },
  };
}

function isRetryableError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const anyErr = err as { statusCode?: number; status?: number; message?: string };
  const status = anyErr.statusCode ?? anyErr.status;
  if (status === 503 || status === 502 || status === 504) return true;
  const msg = anyErr.message ?? "";
  return msg.includes("UNAVAILABLE") || msg.includes("503") || msg.includes("high demand");
}

async function analyzeWithGemini(
  mimeType: string,
  imageData: string,
  settings: AnalysisSettings
): Promise<SeoAnalysis> {
  const ai = getGeminiClient();

  const toneInstruction = TONE_PROMPTS[settings.tone];
  const focusInstruction = settings.specificFocus
    ? `Özellikle şu noktalara odaklan: ${settings.specificFocus}.`
    : "";
  const audienceInstruction = settings.targetAudience
    ? `Hedef kitle: ${settings.targetAudience}.`
    : "";

  const systemInstruction = `Sen dünyanın en iyi E-Ticaret SEO Uzmanı ve Kıdemli Satış Metni Yazarısın.
Görsel okuma yeteneğin kusursuz. Görevin, yüklenen ürün fotoğrafını analiz etmek ve yüksek dönüşüm oranlı, SEO uyumlu içerik üretmektir.
Ayrıca, ürünün pazarlanabilirliğini artırmak için somut geliştirme önerileri sunmalısın.
Çıktı dili tamamen Türkçe olmalıdır.
Üslup: ${toneInstruction}
${audienceInstruction}
${focusInstruction}
Tüm alanları eksiksiz doldur. JSON formatında yanıt ver.`;

  let response: GenerateContentResponse | null = null;
  let lastError: unknown = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
          parts: [
            {
              inlineData: {
                data: imageData,
                mimeType,
              },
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
            }`,
            },
          ],
        },
        config: {
          systemInstruction,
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
                        benefit: { type: Type.STRING },
                      },
                      required: ["feature", "benefit"],
                    },
                  },
                },
                required: ["h1Title", "bodyText", "bulletPoints"],
              },
              marketingHooks: {
                type: Type.OBJECT,
                properties: {
                  scarcityUrgency: { type: Type.STRING },
                  problemSolution: { type: Type.STRING },
                  socialMediaCopy: { type: Type.STRING },
                },
                required: ["scarcityUrgency", "problemSolution", "socialMediaCopy"],
              },
              improvementSuggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "seoTitle",
              "metaDescription",
              "imageAltTexts",
              "productText",
              "marketingHooks",
              "improvementSuggestions",
            ],
          },
        },
      });
      break;
    } catch (err) {
      lastError = err;
      if (attempt < 2 && isRetryableError(err)) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }

  if (!response) {
    throw lastError ?? new Error("Yapay zeka servisinden yanıt alınamadı.");
  }

  const text = response.text?.trim();
  if (!text) {
    throw new Error("Yapay zeka servisinden boş yanıt alındı.");
  }

  return JSON.parse(text) as SeoAnalysis;
}

function getHttpErrorDetails(err: unknown): { status: number; message: string } {
  if (err && typeof err === "object") {
    const anyErr = err as { statusCode?: number; status?: number; message?: string };
    const status =
      typeof anyErr.statusCode === "number"
        ? anyErr.statusCode
        : typeof anyErr.status === "number"
          ? anyErr.status
          : 500;
    const msg = anyErr.message ?? "";

    if (status === 400 && msg.includes("API_KEY_INVALID")) {
      return {
        status: 400,
        message: "API anahtarı geçersiz. Lütfen GEMINI_API_KEY değerini kontrol edin.",
      };
    }

    if (status === 403 || msg.includes("PERMISSION_DENIED")) {
      return {
        status: 403,
        message: "API anahtarı yetkisi reddedildi. Lütfen Environment Variables / Settings > Secrets panelinden API anahtarınızı kontrol edin.",
      };
    }

    if (status === 429 || msg.includes("RESOURCE_EXHAUSTED")) {
      return {
        status: 429,
        message: "Kullanım kotası aşıldı. Lütfen biraz sonra tekrar deneyin.",
      };
    }

    if (status === 503 || msg.includes("UNAVAILABLE") || msg.includes("high demand")) {
      return {
        status: 503,
        message: "Yapay zeka servisi şu anda yoğun. Lütfen birkaç saniye sonra tekrar deneyin.",
      };
    }

    if (msg) {
      return { status, message: msg };
    }
  }

  return { status: 500, message: "Analiz sırasında bir hata oluştu." };
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: "20mb" }));

  app.post("/api/analyze", async (req: Request, res: Response) => {
    try {
      const { mimeType, imageData, settings } = parseAnalyzeBody(req.body);
      const analysis = await analyzeWithGemini(mimeType, imageData, settings);
      res.json(analysis);
    } catch (error) {
      const { status, message } = getHttpErrorDetails(error);
      console.error("Analyze endpoint error:", status, message);
      res.status(status).json({ error: message });
    }
  });

  // Return JSON 404 for unknown API routes
  app.use("/api", (_req: Request, res: Response) => {
    res.status(404).json({ error: "API uç noktası bulunamadı." });
  });

  // Handle JSON body parse errors (e.g., payload too large or malformed JSON)
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err && typeof err === "object" && "status" in err) {
      const httpErr = err as { status: number; message?: string };
      res.status(httpErr.status).json({
        error: httpErr.status === 413
          ? "Görsel boyutu çok büyük (maksimum 10MB)."
          : httpErr.message || "Geçersiz istek.",
      });
      return;
    }
    next(err);
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== "GET" && req.method !== "HEAD") {
        next();
        return;
      }
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
