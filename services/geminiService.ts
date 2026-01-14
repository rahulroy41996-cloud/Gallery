
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateImage = async (prompt: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    // Find the image part in the response
    const candidate = response.candidates?.[0];
    if (!candidate) throw new Error("No candidates returned from AI");

    for (const part of candidate.content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data found in AI response");
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};

export const analyzeImage = async (base64Data: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: base64Data.split(',')[1] || base64Data
            }
          },
          { text: "Describe this image in detail, focusing on style, color palette, and mood. Keep it under 100 words." }
        ]
      }
    });

    return response.text || "No description available.";
  } catch (error) {
    console.error("Error analyzing image:", error);
    return "Failed to analyze image.";
  }
};
