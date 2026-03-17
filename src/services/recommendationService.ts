import * as vscode from 'vscode';
import { AIRecommendation, WorkflowSummary, ProjectProfile, AIProvider } from '../types';

export class RecommendationService {
    private aiProvider: AIProvider;
    private recommendations: AIRecommendation[] = [];
    private lastAnalysisTime?: number;

    constructor(aiProvider: AIProvider) {
        this.aiProvider = aiProvider;
    }

    async analyzeWorkflow(summary: WorkflowSummary, projectProfile: ProjectProfile): Promise<AIRecommendation> {
        // Generate prompt
        const prompt = this.generateAnalysisPrompt(summary, projectProfile);

        try {
            const recommendation = await this.aiProvider.sendRequest(prompt, {
                summary,
                projectProfile
            });

            this.recommendations.push(recommendation);
            this.lastAnalysisTime = Date.now();

            // Keep only last 10 recommendations
            if (this.recommendations.length > 10) {
                this.recommendations = this.recommendations.slice(-10);
            }

            return recommendation;
        } catch (error) {
            console.error('Workflow analysis failed:', error);
            throw error;
        }
    }

    getLastRecommendation(): AIRecommendation | undefined {
        return this.recommendations[this.recommendations.length - 1];
    }

    getAllRecommendations(): AIRecommendation[] {
        return [...this.recommendations];
    }

    getLastAnalysisTime(): number | undefined {
        return this.lastAnalysisTime;
    }

    private generateAnalysisPrompt(summary: WorkflowSummary, projectProfile: ProjectProfile): string {
        const period = `${new Date(summary.period.start).toLocaleString()} to ${new Date(summary.period.end).toLocaleString()}`;

        return `You are an expert software development productivity consultant. Analyze the following workflow data from a ${projectProfile.stack.join(', ')} project and provide actionable recommendations to improve developer productivity, reduce friction, and suggest automation opportunities.

PROJECT CONTEXT:
- Workspace: ${projectProfile.workspaceName}
- Technology Stack: ${projectProfile.stack.join(', ')}
- Available Tools: ${projectProfile.tools.join(', ')}
- Analysis Period: ${period}

WORKFLOW METRICS:
- Total Activity Events: ${summary.totalEvents}
- Top Modified Files: ${summary.topFiles.slice(0, 5).map(f => `${f.file} (${f.count} touches)`).join(', ')}
- Most Common Actions: ${summary.topActions.slice(0, 5).map(a => `${a.action} (${a.count} times)`).join(', ')}
- Current Diagnostics: ${summary.diagnostics.errors} errors, ${summary.diagnostics.warnings} warnings (trend: ${summary.diagnostics.trend})
- Friction Signals: ${summary.frictionSignals.map(f => `${f.type}: ${f.count}`).join(', ')}

INSTRUCTIONS:
1. Focus on patterns that indicate inefficiency, repetition, or friction
2. Suggest specific VS Code extensions, tasks, or commands that would help
3. Consider the project's tech stack when making recommendations
4. Prioritize high-impact, easy-to-implement suggestions
5. Include both automation opportunities and UI/UX improvements

Respond with a JSON object in this exact format:
{
  "summary": "2-3 sentence overview of key workflow patterns and opportunities",
  "frictions": [
    {
      "type": "repetition|errors|navigation|build|test|context_switch|manual_step",
      "title": "Brief, actionable title",
      "evidence": ["Specific evidence from the data", "Another data point"],
      "severity": 1-5
    }
  ],
  "recommendations": [
    {
      "title": "Specific recommendation title",
      "why": "Why this will help productivity",
      "impact": "low|medium|high",
      "implementationHint": "How to implement this suggestion",
      "category": "automation|ui|task|testing|server|debugging|repo-structure"
    }
  ],
  "suggestedCommands": [
    {
      "name": "VS Code Command Name",
      "commandId": "actual.vscode.command.id",
      "description": "What this command does"
    }
  ]
}

Be specific, actionable, and focused on measurable productivity improvements.`;
    }
}