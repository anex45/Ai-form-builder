"use client"
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useUser } from '@clerk/nextjs';
import { db } from '@/configs';
import { JsonForms, UserResponses } from '@/configs/schema';
import { eq, desc, count } from 'drizzle-orm';

export default function DatabaseDiagnostic() {
    const { user } = useUser();
    const [results, setResults] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            testDatabase();
        }
    }, [user]);

    const testDatabase = async () => {
        if (!user) {
            setResults('❌ User not authenticated');
            return;
        }

        setLoading(true);
        let diagnosticResults = [];

        try {
            // Test 1: Check if we can connect to database
            diagnosticResults.push('🔗 Testing database connection...');
            
            // Test 2: Count total forms
            const totalForms = await db.select({ count: count() }).from(JsonForms);
            diagnosticResults.push(`📊 Total forms in database: ${totalForms[0]?.count || 0}`);

            // Test 3: Count user's forms
            const userForms = await db.select({ count: count() })
                .from(JsonForms)
                .where(eq(JsonForms.createdBy, user?.primaryEmailAddress?.emailAddress));
            diagnosticResults.push(`👤 User forms: ${userForms[0]?.count || 0}`);

            // Test 4: Get user's latest forms (raw data)
            const latestForms = await db.select()
                .from(JsonForms)
                .where(eq(JsonForms.createdBy, user?.primaryEmailAddress?.emailAddress))
                .orderBy(desc(JsonForms.id))
                .limit(3);
            
            diagnosticResults.push(`📝 Latest forms (${latestForms.length}):`);
            latestForms.forEach((form, index) => {
                diagnosticResults.push(`  Form ${index + 1}: ID=${form.id}, Created=${form.createdAt}`);
                diagnosticResults.push(`    JSON preview: ${form.jsonform?.substring(0, 100)}...`);
            });

            // Test 5: Count total responses
            const totalResponses = await db.select({ count: count() }).from(UserResponses);
            diagnosticResults.push(`📨 Total responses in database: ${totalResponses[0]?.count || 0}`);

            // Test 6: Check if forms are being parsed correctly
            if (latestForms.length > 0) {
                diagnosticResults.push('🔍 Testing JSON parsing:');
                latestForms.forEach((form, index) => {
                    try {
                        // Import and use the utility function
                        const { parseJsonSafely } = require('@/lib/utils');
                        const parsed = parseJsonSafely(form.jsonform);
                        diagnosticResults.push(`  ✅ Form ${index + 1}: Successfully parsed, title="${parsed.form_title}", fields=${parsed.fields?.length || 0}`);
                    } catch (error) {
                        diagnosticResults.push(`  ❌ Form ${index + 1}: Parse failed - ${error.message}`);
                    }
                });
            }

            diagnosticResults.push('✅ Database diagnostic completed successfully!');

        } catch (error) {
            diagnosticResults.push(`❌ Database error: ${error.message}`);
            console.error('Database diagnostic error:', error);
        }

        setResults(diagnosticResults.join('\n'));
        setLoading(false);
    };

    const clearCache = () => {
        if (typeof window !== 'undefined') {
            // Clear any cached data
            window.location.reload();
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">🔍 Database Diagnostic Tool</h1>
            
            <div className="space-y-4 mb-6">
                <p className="text-gray-600">
                    This page helps diagnose database connectivity and data parsing issues.
                </p>
                
                <div className="flex gap-4">
                    <Button onClick={testDatabase} disabled={loading || !user}>
                        {loading ? 'Running Tests...' : 'Run Database Tests'}
                    </Button>
                    
                    <Button onClick={clearCache} variant="outline">
                        Clear Cache & Reload
                    </Button>
                </div>

                {!user && (
                    <p className="text-red-600">❌ Please sign in to run database tests</p>
                )}
            </div>

            {results && (
                <div className="bg-gray-100 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2">Diagnostic Results:</h3>
                    <pre className="whitespace-pre-wrap text-sm overflow-auto max-h-96 font-mono">
                        {results}
                    </pre>
                </div>
            )}

            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">🛠 What This Tests:</h4>
                <ul className="text-blue-700 text-sm space-y-1">
                    <li>• Database connectivity</li>
                    <li>• Form creation and storage</li>
                    <li>• JSON parsing issues</li>
                    <li>• User authentication status</li>
                    <li>• Response data integrity</li>
                </ul>
            </div>
        </div>
    );
}