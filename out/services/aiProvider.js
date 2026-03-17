"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIProviderFactory = exports.OpenAIProvider = void 0;
const vscode = __importStar(require("vscode"));
const axios_1 = __importDefault(require("axios"));
class OpenAIProvider {
    constructor(endpoint, apiKey, model) {
        this.endpoint = endpoint;
        this.apiKey = apiKey;
        this.model = model;
    }
    async sendRequest(prompt, data) {
        try {
            const response = await axios_1.default.post(this.endpoint, {
                model: this.model,
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 2000
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 30000 // 30 seconds
            });
            const content = response.data.choices?.[0]?.message?.content;
            if (!content) {
                throw new Error('Invalid response from AI provider');
            }
            // Parse the JSON response
            const recommendation = JSON.parse(content);
            // Validate the structure
            this.validateRecommendation(recommendation);
            return recommendation;
        }
        catch (error) {
            console.error('AI request failed:', error);
            throw new Error(`AI analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    validateRecommendation(rec) {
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
exports.OpenAIProvider = OpenAIProvider;
class AIProviderFactory {
    static async createProvider() {
        const config = vscode.workspace.getConfiguration('projectCopilot.ai');
        const endpoint = config.get('endpointUrl', '');
        const apiKey = config.get('apiKey', '');
        const model = config.get('modelName', 'gpt-4');
        if (!endpoint || !apiKey) {
            throw new Error('AI endpoint and API key must be configured');
        }
        // For now, assume OpenAI-compatible
        return new OpenAIProvider(endpoint, apiKey, model);
    }
}
exports.AIProviderFactory = AIProviderFactory;
//# sourceMappingURL=aiProvider.js.map