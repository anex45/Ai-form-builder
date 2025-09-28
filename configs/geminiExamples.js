// Example usage of the new Gemini API
import { GoogleGenAI } from "@google/genai";

// For Next.js applications, we need to explicitly pass the API key
const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

// Basic usage example
export async function basicExample() {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: "Explain how AI works in a few words",
    });
    console.log(response.text);
}

// Example with thinking disabled (faster and more cost-effective)
export async function exampleWithThinkingDisabled() {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: "Explain how AI works in a few words",
        config: {
            thinkingConfig: {
                thinkingBudget: 0, // Disables thinking
            },
        }
    });
    console.log(response.text);
}

// Example with custom configuration
export async function advancedExample() {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: "Generate a JSON form structure",
        config: {
            responseFormat: { type: "json" },
            thinkingConfig: {
                thinkingBudget: 0
            },
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 4096,
            }
        }
    });
    console.log(response.text);
}

// Example with vision capabilities (if you need to analyze images)
export async function visionExample(imageData) {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
            {
                text: "What do you see in this image?"
            },
            {
                inlineData: {
                    mimeType: "image/jpeg",
                    data: imageData
                }
            }
        ],
        config: {
            thinkingConfig: {
                thinkingBudget: 0
            }
        }
    });
    console.log(response.text);
}