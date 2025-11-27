import { GoogleGenAI } from "@google/genai";
import { GenerateImageRequest, GeneratedImageResponse } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash-image';

export const generateImageContent = async (
  request: GenerateImageRequest
): Promise<GeneratedImageResponse> => {
  try {
    const { prompt, referenceImageBase64, stylePreset, aspectRatio } = request;

    // Construct the full prompt with style
    const fullPrompt = stylePreset 
      ? `${prompt}. Style: ${stylePreset}` 
      : prompt;

    // Prepare contents
    const parts: any[] = [];

    // If there is a reference image, add it first (Image-to-Image / Edit)
    if (referenceImageBase64) {
      // Clean base64 string if it contains metadata
      const cleanBase64 = referenceImageBase64.split(',')[1] || referenceImageBase64;
      
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg', // Assuming jpeg/png, API handles common types
          data: cleanBase64,
        },
      });
      
      parts.push({
        text: fullPrompt || "Enhance this image", // Fallback prompt if empty
      });
    } else {
      // Text-to-Image only
      parts.push({
        text: fullPrompt,
      });
    }

    // Call API
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: parts,
      },
      config: {
        // Although the guide says imageConfig is for gemini-3-pro-image-preview, 
        // passing standard generation config is good practice if supported, 
        // but for flash-image we rely on prompt + model defaults primarily.
        // We will pass the aspect ratio if it's strictly generation (no image input),
        // or let the model infer for edits. 
        // Note: 'gemini-2.5-flash-image' generally follows the prompt for AR 
        // or defaults to 1:1. Explicit imageConfig is more robust on Pro.
        // We'll keep it simple for Flash as per guidelines.
      }
    });

    // Parse Response
    if (!response.candidates || response.candidates.length === 0) {
      throw new Error("No candidates returned from Gemini.");
    }

    const candidate = response.candidates[0];
    const contentParts = candidate.content?.parts;

    if (!contentParts) {
      throw new Error("No content parts in response.");
    }

    // Look for image part
    let base64Image = null;
    
    for (const part of contentParts) {
      if (part.inlineData && part.inlineData.data) {
        base64Image = part.inlineData.data;
        break;
      }
    }

    if (!base64Image) {
      // Fallback: Check if there's text explaining why (e.g. safety block)
      const textPart = contentParts.find(p => p.text);
      if (textPart) {
        throw new Error(`Generation failed: ${textPart.text}`);
      }
      throw new Error("No image data found in response.");
    }

    return {
      imageUrl: `data:image/jpeg;base64,${base64Image}`,
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};