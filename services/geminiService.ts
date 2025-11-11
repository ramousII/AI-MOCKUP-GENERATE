
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

interface Base64Image {
  data: string;
  mimeType: string;
}

export const generateMockup = async (prompt: string, image: Base64Image): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: image.data,
              mimeType: image.mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
          responseModalities: [Modality.IMAGE],
      },
    });

    const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
    
    if (imagePart?.inlineData?.data) {
      return imagePart.inlineData.data;
    }

    // If we are here, no image was generated. Provide a more specific error.
    const textResponse = response.text?.trim();
    if (textResponse) {
        throw new Error(`The model did not generate an image. Response: "${textResponse}"`);
    }

    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== 'STOP') {
        throw new Error(`Image generation failed due to: ${finishReason}. Please adjust your prompt or image.`);
    }

    throw new Error("No image data was found in the API response. Please try again.");

  } catch (error) {
    console.error("Error generating mockup with Gemini API:", error);
    // Re-throw the error to be caught by the UI component, which will display the message.
    if (error instanceof Error) {
        throw error;
    }
    throw new Error("An unexpected error occurred while generating the mockup.");
  }
};
