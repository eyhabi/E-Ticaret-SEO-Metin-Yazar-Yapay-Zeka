import type { SeoAnalysis, AnalysisSettings } from "../types";

export const analyzeProductImage = async (
  base64Image: string,
  settings: AnalysisSettings
): Promise<SeoAnalysis> => {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      base64Image,
      settings,
    }),
  });

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON response
  }

  if (!response.ok) {
    const errorMessage =
      data && typeof data === "object" && "error" in data && typeof (data as { error: unknown }).error === "string"
        ? (data as { error: string }).error
        : "Analiz sırasında bir hata oluştu.";
    throw new Error(errorMessage);
  }

  return data as SeoAnalysis;
};
