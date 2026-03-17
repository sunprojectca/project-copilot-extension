# Example AI Analysis Prompt

This is an example of the prompt sent to the AI provider for workflow analysis.

## Prompt Structure

The extension generates a detailed prompt that includes:

1. **Project Context**: Workspace name, tech stack, available tools
2. **Workflow Metrics**: Event counts, top files/actions, diagnostics
3. **Analysis Instructions**: Specific guidance for generating structured recommendations
4. **Output Format**: Strict JSON schema requirements

## Sample Generated Prompt

```
You are an expert software development productivity consultant. Analyze the following workflow data from a Node.js, TypeScript, Svelte project and provide actionable recommendations to improve developer productivity, reduce friction, and suggest automation opportunities.

PROJECT CONTEXT:
- Workspace: my-svelte-app
- Technology Stack: Node.js, TypeScript, Svelte, Vite
- Available Tools: npm, yarn, eslint, prettier

WORKFLOW METRICS:
- Total Activity Events: 1250
- Top Modified Files: src/App.svelte (45 touches), src/components/Button.svelte (32 touches), package.json (28 touches)
- Most Common Actions: fileEdited (380 times), fileSaved (245 times), diagnosticsChanged (89 times)
- Current Diagnostics: 3 errors, 12 warnings (trend: improving)
- Friction Signals: diagnosticsChanged: 89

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

Be specific, actionable, and focused on measurable productivity improvements.
```

## Expected AI Response

```json
{
  "summary": "The workflow shows frequent file edits and saves with moderate diagnostic issues. The Svelte application development involves heavy component work with some build-related friction.",
  "frictions": [
    {
      "type": "repetition",
      "title": "Frequent component file switching",
      "evidence": ["High touch count on Button.svelte", "Multiple component files in top modified list"],
      "severity": 3
    },
    {
      "type": "errors",
      "title": "Persistent TypeScript errors",
      "evidence": ["3 current errors", "diagnosticsChanged events indicate ongoing issues"],
      "severity": 4
    }
  ],
  "recommendations": [
    {
      "title": "Install Svelte VS Code extension",
      "why": "Provides better IntelliSense, syntax highlighting, and Svelte-specific features",
      "impact": "high",
      "implementationHint": "Install 'svelte.svelte-vscode' extension from marketplace",
      "category": "ui"
    },
    {
      "title": "Set up automated TypeScript error checking",
      "why": "Reduces time spent on fixing preventable errors",
      "impact": "medium",
      "implementationHint": "Configure VS Code to run tsc --noEmit on save",
      "category": "task"
    },
    {
      "title": "Create component snippets",
      "why": "Speeds up creation of repetitive Svelte components",
      "impact": "medium",
      "implementationHint": "Add custom snippets for common component patterns",
      "category": "automation"
    }
  ],
  "suggestedCommands": [
    {
      "name": "Svelte: Extract Component",
      "commandId": "svelte.extractComponent",
      "description": "Extract selected code into a new Svelte component"
    },
    {
      "name": "TypeScript: Restart TS Server",
      "commandId": "typescript.restartTsServer",
      "description": "Restart TypeScript language server to clear errors"
    }
  ]
}
```