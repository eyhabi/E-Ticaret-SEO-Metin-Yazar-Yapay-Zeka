import type { SeoAnalysis, AnalysisSettings } from "../types";

export const analyzeProductImage = async (
  base64Image: string,
  settings: AnalysisSettings
): Promise<SeoAnalysis> => {
  let response: Response;
  try {
    response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        base64Image,
        settings,
      }),
    });
  } catch {
    throw new Error("Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.");
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON response
  }

  if (!response.ok) {
    if (
      data &&
      typeof data === "object" &&
      "error" in data &&
      typeof (data as { error: unknown }).error === "string"
    ) {
      throw new Error((data as { error: string }).error);
    }

    if (response.status === 404) {
      throw new Error("Analiz servisi (/api/analyze) bulunamadı. Sunucu veya Vercel API yapılandırmasını kontrol edin.");
    }
    if (response.status === 413) {
      throw new Error("Görsel boyutu sunucu sınırını aşıyor. Lütfen daha küçük bir görsel deneyin.");
    }
    if (response.status === 504) {
      throw new Error("Analiz isteği zaman aşımına uğradı. Lütfen tekrar deneyin.");
    }

    throw new Error("Analiz sırasında bir hata oluştu.");
  }

  if (!data || typeof data !== "object") {
    throw new Error("Sunucudan geçersiz analiz yanıtı alındı.");
  }

  return data as SeoAnalysis;
};
