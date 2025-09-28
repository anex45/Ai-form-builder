import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

// Utility function to clean JSON strings from Gemini API responses
export function cleanJsonString(jsonString) {
  if (!jsonString) return jsonString;
  
  // Remove markdown code blocks if present
  let cleaned = jsonString.replace(/```json\n?/g, '').replace(/```\n?/g, '');
  
  // Trim whitespace
  cleaned = cleaned.trim();
  
  // Extract JSON object if there's extra text
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    cleaned = jsonMatch[0];
  }
  
  return cleaned;
}

// Safe JSON parsing with cleaning
export function parseJsonSafely(jsonString) {
  try {
    const cleaned = cleanJsonString(jsonString);
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("JSON parsing failed:", error);
    console.log("Failed string:", jsonString);
    throw error;
  }
}
