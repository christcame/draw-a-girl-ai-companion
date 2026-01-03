
export type Page = 'generator' | 'settings' | 'gallery';

export interface DiceConfig {
  hairColors: string[];
  hairStyles: string[];
  builds: string[];
  outfits: string[];
  accessories: string[];
  tattoos: string[];
  heights: string[];
  activities: string[];
  imageDimensions: string[];
  photoTypes: string[];
  [key: string]: string[];
}

export interface DiceRolls {
  selectedHair: string;
  selectedHairStyle: string;
  selectedBuild: string;
  selectedOutfit: string;
  selectedAccessories: string;
  selectedTattoos: string;
  selectedHeight: string;
  selectedActivity: string;
  selectedDimensions: string;
  selectedPhotoType: string;
  selectedVariations: number;
}

export interface Message {
  id: number;
  text: string;
  type: 'info' | 'error';
}

export interface GeneratedImage {
  url: string;
  filename: string;
}

export interface GeneratedContent {
  story: string;
  traits: string;
  details: any[];
  dialogue: string;
  social: string;
  videoUrl: string;
  poem: string;
}

export interface LoadingStates {
  isGeneratingImages: boolean;
  isRewritingPrompt: boolean;
  isGeneratingStory: boolean;
  isGeneratingTraits: boolean;
  isGeneratingDetails: boolean;
  isGeneratingDialogue: boolean;
  isGeneratingSocial: boolean;
  isGeneratingVideo: boolean;
  isGeneratingPoem: boolean;
}

export interface VideoGenerationStatus {
    done: boolean;
    progressMessage: string;
    downloadUrl?: string;
    error?: string;
}
