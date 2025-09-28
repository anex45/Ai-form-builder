import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

// Server-side API route - API key is kept secure on the server
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

export async function POST(request) {
    try {
        // Parse the request body
        const { prompt, options = {} } = await request.json();

        if (!prompt) {
            return NextResponse.json(
                { error: "Prompt is required" },
                { status: 400 }
            );
        }

        // Configure the request
        const config = {
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseFormat: { type: "json" },
                thinkingConfig: {
                    thinkingBudget: 0 // Disable thinking for speed and cost efficiency
                },
                ...options.config
            }
        };

        // Generate content using Gemini API
        const response = await ai.models.generateContent(config);

        return NextResponse.json({
            success: true,
            text: response.text,
            response: response
        });

    } catch (error) {
        console.error("Gemini API Error:", error);
        return NextResponse.json(
            { 
                success: false, 
                error: "Failed to generate content",
                details: error.message 
            },
            { status: 500 }
        );
    }
}