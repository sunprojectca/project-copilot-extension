import { ActivityEvent, WorkflowSummary } from '../types';

export class Summarizer {
    summarizeEvents(events: ActivityEvent[], startTime: number, endTime: number): WorkflowSummary {
        const fileTouches = new Map<string, number>();
        const actionCounts = new Map<string, number>();
        const frictionSignals = new Map<string, number>();
        const repeatedSequences: Array<{ sequence: string[]; count: number }> = [];

        let diagnosticsErrors = 0;
        let diagnosticsWarnings = 0;
        let lastDiagnosticsTime = 0;

        // Process events
        for (const event of events) {
            // File touches
            if (event.data.file) {
                fileTouches.set(event.data.file, (fileTouches.get(event.data.file) || 0) + 1);
            }

            // Action counts
            actionCounts.set(event.type, (actionCounts.get(event.type) || 0) + 1);

            // Friction signals
            if (event.type === 'diagnosticsChanged') {
                diagnosticsErrors = Math.max(diagnosticsErrors, event.data.errors || 0);
                diagnosticsWarnings = Math.max(diagnosticsWarnings, event.data.warnings || 0);
                lastDiagnosticsTime = event.timestamp;
            }

            // Detect repeated sequences (simplified)
            // In a real implementation, this would track sequences of actions
        }

        // Calculate diagnostics trend (simplified)
        const diagnosticsTrend: 'improving' | 'stable' | 'worsening' = 'stable';

        // Top files
        const topFiles = Array.from(fileTouches.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([file, count]) => ({ file, count }));

        // Top actions
        const topActions = Array.from(actionCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([action, count]) => ({ action, count }));

        // Friction signals
        const frictionList = Array.from(frictionSignals.entries())
            .map(([type, count]) => ({ type, count }));

        return {
            period: { start: startTime, end: endTime },
            totalEvents: events.length,
            topFiles,
            topActions,
            frictionSignals: frictionList,
            diagnostics: {
                errors: diagnosticsErrors,
                warnings: diagnosticsWarnings,
                trend: diagnosticsTrend
            },
            repeatedSequences
        };
    }

    generatePrompt(summary: WorkflowSummary, projectProfile: any): string {
        return `Analyze this development workflow data and provide recommendations for improving productivity, automation, and workflow efficiency.

Project Profile:
- Workspace: ${projectProfile.workspaceName}
- Tech Stack: ${projectProfile.stack.join(', ')}
- Tools: ${projectProfile.tools.join(', ')}

Workflow Summary (${new Date(summary.period.start).toISOString()} to ${new Date(summary.period.end).toISOString()}):
- Total Events: ${summary.totalEvents}
- Top Files: ${summary.topFiles.map(f => `${f.file} (${f.count})`).join(', ')}
- Top Actions: ${summary.topActions.map(a => `${a.action} (${a.count})`).join(', ')}
- Diagnostics: ${summary.diagnostics.errors} errors, ${summary.diagnostics.warnings} warnings (trend: ${summary.diagnostics.trend})
- Friction Signals: ${summary.frictionSignals.map(f => `${f.type} (${f.count})`).join(', ')}

Please provide structured recommendations in JSON format with the following schema:
{
  "summary": "brief overview of workflow patterns",
  "frictions": [
    {
      "type": "repetition|errors|navigation|build|test|context_switch|manual_step",
      "title": "short title",
      "evidence": ["evidence1", "evidence2"],
      "severity": 1-5
    }
  ],
  "recommendations": [
    {
      "title": "recommendation title",
      "why": "reasoning",
      "impact": "low|medium|high",
      "implementationHint": "how to implement",
      "category": "automation|ui|task|testing|server|debugging|repo-structure"
    }
  ],
  "suggestedCommands": [
    {
      "name": "command name",
      "commandId": "vscode command id",
      "description": "what it does"
    }
  ]
}`;
    }
}