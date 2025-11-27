export interface GenerateImageRequest {
  prompt: string;
  referenceImageBase64?: string; // Optional: for image-to-image or editing
  stylePreset?: string;
  aspectRatio?: string;
}

export interface GeneratedImageResponse {
  imageUrl: string;
  finishReason?: string;
}

export enum AppMode {
  TEXT_TO_IMAGE = 'TEXT_TO_IMAGE',
  IMAGE_TO_IMAGE = 'IMAGE_TO_IMAGE',
}

export interface StylePreset {
  id: string;
  label: string;
  promptSuffix: string;
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '3:4',
  LANDSCAPE = '4:3',
  WIDE = '16:9',
  TALL = '9:16',
}