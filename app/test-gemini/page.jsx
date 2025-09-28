"use client"
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';

// Test component to verify the secure Gemini API implementation
export default function GeminiApiTest() {
    const [result, setResult] = useState('');
    const [loading, setLoading] = useState(false);

    const testBasicApi = async () => {
        setLoading(true);
        try {
            // Test the health check endpoint
            const healthResponse = await fetch('/api/gemini');
            const healthData = await healthResponse.json();
            console.log('Health check:', healthData);

            // Test content generation
            const response = await fetch('/api/gemini', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    prompt: "Generate a simple JSON object with fields: name, email, and message for a contact form",
                    responseFormat: "json",
                    thinkingEnabled: false
                }),
            });

            const data = await response.json();
            console.log('API Response:', data);
            
            if (data.success) {
                setResult(data.text);
            } else {
                setResult(`Error: ${data.error}`);
            }
        } catch (error) {
            console.error('Test failed:', error);
            setResult(`Test failed: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const testLegacyApi = async () => {
        setLoading(true);
        try {
            // Test using the legacy AIChatSession interface
            const { AIChatSession } = await import('@/configs/aiModel');
            const result = await AIChatSession.sendMessage("Generate a simple contact form structure");
            console.log('Legacy API Result:', result);
            setResult(result.response.text());
        } catch (error) {
            console.error('Legacy test failed:', error);
            setResult(`Legacy test failed: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-4">🔒 Secure Gemini API Test</h2>
            
            <div className="space-y-4">
                <div className="flex gap-4">
                    <Button 
                        onClick={testBasicApi} 
                        disabled={loading}
                        variant="default"
                    >
                        {loading ? 'Testing...' : 'Test Direct API'}
                    </Button>
                    
                    <Button 
                        onClick={testLegacyApi} 
                        disabled={loading}
                        variant="outline"
                    >
                        {loading ? 'Testing...' : 'Test Legacy Interface'}
                    </Button>
                </div>

                {result && (
                    <div className="mt-4">
                        <h3 className="font-semibold mb-2">Result:</h3>
                        <pre className="bg-gray-100 p-4 rounded-lg overflow-auto text-sm">
                            {typeof result === 'string' ? result : JSON.stringify(result, null, 2)}
                        </pre>
                    </div>
                )}

                <div className="mt-6 p-4 bg-green-50 rounded-lg">
                    <h4 className="font-semibold text-green-800 mb-2">✅ Security Features:</h4>
                    <ul className="text-green-700 text-sm space-y-1">
                        <li>• API key stored securely on server (not in browser)</li>
                        <li>• All requests go through Next.js API routes</li>
                        <li>• Server-side validation and error handling</li>
                        <li>• Backward compatibility with existing code</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}