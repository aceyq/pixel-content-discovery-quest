export type BiomesResponse = {
    k: number;
    row_count: number;
    biomes: Record<string, string[]>;
  };
  
  export type SearchResponse = {
    query: string;
    count: number;
    results: string[];
  };
  
  export type RecommendationExplanation = {
    title: string;
    score: number;
    npc_says: string;
  };
  
  export type RecommendResponse = {
    input_title: string;
    k: number;
    recommendations: string[];
    explanations: RecommendationExplanation[];
  };

  export type PlayerProfile = {
    name: string;
  
    // hex colors
    skin: string;
    hair: string;
    outfit: string;
    eyeColor: string;
  
    outfitStyle: "dress" | "hoodie" | "suit";
    accessory: "none" | "bow" | "star" | "glasses";
  };
  
  
  
  
  