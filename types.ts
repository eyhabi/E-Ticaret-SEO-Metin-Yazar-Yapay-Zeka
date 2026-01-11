
export interface SeoAnalysis {
  seoTitle: string;
  metaDescription: string;
  imageAltTexts: string[];
  productText: {
    h1Title: string;
    bodyText: string;
    bulletPoints: Array<{
      feature: string;
      benefit: string;
    }>;
  };
  marketingHooks: {
    scarcityUrgency: string;
    problemSolution: string;
    socialMediaCopy: string;
  };
  improvementSuggestions: string[];
}

export interface AnalysisSettings {
  tone: 'professional' | 'persuasive' | 'luxury' | 'playful' | 'minimalist';
  targetAudience: string;
  specificFocus: string;
}

export interface AppState {
  image: string | null;
  loading: boolean;
  result: SeoAnalysis | null;
  error: string | null;
  settings: AnalysisSettings;
}
