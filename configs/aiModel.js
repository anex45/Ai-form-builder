// Client-side wrapper for secure server-side Gemini API calls
// This approach keeps the API key secure on the server

// Create a wrapper function for generating content via API route
export const generateContent = async (prompt, options = {}) => {
    try {
        const response = await fetch('/api/gemini', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                prompt,
                model: options.model || "gemini-2.5-flash",
                responseFormat: options.responseFormat || "json",
                thinkingEnabled: options.thinkingEnabled || false,
                customConfig: options.config || {}
            }),
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.error || 'Failed to generate content');
        }

        return {
            text: data.text,
            model: data.model,
            thinkingEnabled: data.thinkingEnabled,
            timestamp: data.timestamp
        };
    } catch (error) {
        console.error('Error calling Gemini API:', error);
        throw error;
    }
};

// Legacy compatibility - create a chat session wrapper
export const AIChatSession = {
    sendMessage: async (message) => {
        const response = await generateContent(message, {
            responseFormat: "json",
            thinkingEnabled: false
        });
        return {
            response: {
                text: () => response.text
            }
        };
    }
};
