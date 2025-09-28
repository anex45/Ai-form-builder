import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { cleanJsonString } from "@/lib/utils";

// Server-side Gemini API handler - keeps API key secure
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("GEMINI_API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey });

export async function POST(request) {
    try {
        if (!apiKey) {
            return NextResponse.json(
                { error: "Gemini API key is not configured" },
                { status: 500 }
            );
        }

        const { 
            prompt, 
            model = "gemini-2.5-flash", 
            responseFormat = "json",
            thinkingEnabled = false,
            customConfig = {} 
        } = await request.json();

        if (!prompt) {
            return NextResponse.json(
                { error: "Prompt is required" },
                { status: 400 }
            );
        }

        // Build the configuration
        const config = {
            model,
            contents: prompt,
            config: {
                thinkingConfig: {
                    thinkingBudget: thinkingEnabled ? 1000 : 0
                },
                ...customConfig
            }
        };

        // Add response format if specified
        if (responseFormat === "json") {
            config.config.responseFormat = { type: "json" };
        }

        console.log("Generating content with config:", JSON.stringify(config, null, 2));

        // Generate content using Gemini API
        const response = await ai.models.generateContent(config);
        
        console.log("Raw Gemini Response:", response.text);
        
        // Clean the response text using utility function
        let cleanedText = cleanJsonString(response.text);
        
        // Validate JSON if responseFormat is json
        if (responseFormat === "json") {
            try {
                JSON.parse(cleanedText);
                console.log("JSON validation successful");
            } catch (jsonError) {
                console.error("JSON validation failed:", jsonError);
                console.log("Cleaned text:", cleanedText);
                throw new Error(`Invalid JSON response from Gemini API: ${jsonError.message}`);
            }
        }

        return NextResponse.json({
            success: true,
            text: cleanedText,
            originalText: response.text,
            model: model,
            thinkingEnabled,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Gemini API Error:", error);
        return NextResponse.json(
            { 
                success: false, 
                error: "Failed to generate content",
                details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
            },
            { status: 500 }
        );
    }
}

// Optional: Add GET method for health check
export async function GET() {
    return NextResponse.json({
        status: "API endpoint is working",
        hasApiKey: !!apiKey,
        timestamp: new Date().toISOString()
    });
}