"use client"
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { parseJsonSafely, cleanJsonString } from '@/lib/utils';

export default function JsonTestPage() {
    const [testResult, setTestResult] = useState('');

    const testJsonCleaning = () => {
        // Test cases that might come from Gemini
        const testCases = [
            '```json\n{"form_title": "Test Form", "fields": []}\n```',
            '```json\n{"form_title": "Test Form", "fields": []}\n```\n\nThis is a test form.',
            '{"form_title": "Test Form", "fields": []}',
            'Here is your JSON:\n```json\n{"form_title": "Test Form", "fields": []}\n```\nUse this form.'
        ];

        const results = testCases.map((testCase, index) => {
            try {
                const cleaned = cleanJsonString(testCase);
                const parsed = JSON.parse(cleaned);
                return `Test ${index + 1}: ✅ Success - ${JSON.stringify(parsed, null, 2)}`;
            } catch (error) {
                return `Test ${index + 1}: ❌ Failed - ${error.message}`;
            }
        });

        setTestResult(results.join('\n\n'));
    };

    const testApiCall = async () => {
        try {
            setTestResult('Testing API call...');
            
            const response = await fetch('/api/gemini', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: 'Generate a simple JSON form with just name and email fields',
                    responseFormat: 'json',
                    thinkingEnabled: false
                })
            });

            const data = await response.json();
            
            if (data.success) {
                // Test if the returned JSON is valid
                const parsed = JSON.parse(data.text);
                setTestResult(`API Test: ✅ Success\n\nCleaned Response:\n${JSON.stringify(parsed, null, 2)}\n\nOriginal Response:\n${data.originalText || 'N/A'}`);
            } else {
                setTestResult(`API Test: ❌ Failed - ${data.error}`);
            }
        } catch (error) {
            setTestResult(`API Test: ❌ Error - ${error.message}`);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">🧪 JSON Cleaning Test Page</h1>
            
            <div className="space-y-4 mb-6">
                <Button onClick={testJsonCleaning} variant="outline">
                    Test JSON Cleaning Functions
                </Button>
                
                <Button onClick={testApiCall} variant="default">
                    Test Live API Call
                </Button>
            </div>

            {testResult && (
                <div className="bg-gray-100 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2">Test Results:</h3>
                    <pre className="whitespace-pre-wrap text-sm overflow-auto max-h-96">
                        {testResult}
                    </pre>
                </div>
            )}

            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">🔧 What This Tests:</h4>
                <ul className="text-blue-700 text-sm space-y-1">
                    <li>• JSON cleaning from markdown code blocks</li>
                    <li>• Extraction of JSON from mixed text responses</li>
                    <li>• API response parsing and validation</li>
                    <li>• Error handling for malformed JSON</li>
                </ul>
            </div>
        </div>
    );
}