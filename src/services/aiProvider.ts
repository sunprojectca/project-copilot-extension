import * as vscode from 'vscode';
import axios, { AxiosResponse } from 'axios';
import { AIProvider as IAIProvider, AIRecommendation } from '../types';

export class OpenAIProvider implements IAIProvider {
    private endpoint: string;
    private apiKey: string;
    private model: string;

    constructor(endpoint: string, apiKey: string, model: string) {
        this.endpoint = endpoint;
        this.apiKey = apiKey;
        this.model = model;
    }

    async sendRequest(prompt: string, data: any): Promise<AIRecommendation> {
        try {
            const response: AxiosResponse = await axios.post(
                this.endpoint,
                {
                    model: this.model,
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 2000
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 30000 // 30 seconds
                }
            );

            const content = response.data.choices?.[0]?.message?.content;
            if (!content) {
                throw new Error('Invalid response from AI provider');
            }

            // Parse the JSON response
            const recommendation: AIRecommendation = JSON.parse(content);

            // Validate the structure
            this.validateRecommendation(recommendation);

            return recommendation;
        } catch (error) {
            console.error('AI request failed:', error);
            throw new Error(`AI analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    private validateRecommendation(rec: AIRecommendation): void {
        if (!rec.summary || typeof rec.summary !== 'string') {
            throw new Error('Invalid recommendation: missing or invalid summary');
        }
        if (!Array.isArray(rec.frictions)) {
            throw new Error('Invalid recommendation: frictions must be an array');
        }
        if (!Array.isArray(rec.recommendations)) {
            throw new Error('Invalid recommendation: recommendations must be an array');
        }
        if (!Array.isArray(rec.suggestedCommands)) {
            throw new Error('Invalid recommendation: suggestedCommands must be an array');
        }
    }
}

export class AIProviderFactory {
    static async createProvider(): Promise<IAIProvider> {
        const config = vscode.workspace.getConfiguration('projectCopilot.ai');
        const endpoint = config.get<string>('endpointUrl', '');
        const apiKey = config.get<string>('apiKey', '');
        const model = config.get<string>('modelName', 'gpt-4');

        if (!endpoint || !apiKey) {
            throw new Error('AI endpoint and API key must be configured');
        }

        // For now, assume OpenAI-compatible
        return new OpenAIProvider(endpoint, apiKey, model);
    }
}