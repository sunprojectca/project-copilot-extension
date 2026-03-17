import * as vscode from 'vscode';

export interface ProjectProfile {
    workspaceName: string;
    rootPath: string;
    stack: string[];
    tools: string[];
    hasPackageJson: boolean;
    hasTsConfig: boolean;
    hasSvelteConfig: boolean;
    hasViteConfig: boolean;
    hasCMakeLists: boolean;
    hasDotNetSolution: boolean;
    hasDockerCompose: boolean;
    hasRedisConfig: boolean;
    hasEnvFiles: boolean;
    hasVscodeSettings: boolean;
}

export interface ActivityEvent {
    timestamp: number;
    type: 'fileOpened' | 'fileEdited' | 'fileSaved' | 'terminalCommand' | 'taskExecuted' | 'debugStarted' | 'debugStopped' | 'testStarted' | 'testStopped' | 'gitAction' | 'commandInvoked' | 'diagnosticsChanged';
    data: any;
    workspace: string;
}

export interface WorkflowSummary {
    period: {
        start: number;
        end: number;
    };
    totalEvents: number;
    topFiles: Array<{ file: string; count: number }>;
    topActions: Array<{ action: string; count: number }>;
    frictionSignals: Array<{ type: string; count: number }>;
    diagnostics: {
        errors: number;
        warnings: number;
        trend: 'improving' | 'stable' | 'worsening';
    };
    repeatedSequences: Array<{ sequence: string[]; count: number }>;
}

export interface AIRecommendation {
    summary: string;
    frictions: Array<{
        type: 'repetition' | 'errors' | 'navigation' | 'build' | 'test' | 'context_switch' | 'manual_step';
        title: string;
        evidence: string[];
        severity: number; // 1-5
    }>;
    recommendations: Array<{
        title: string;
        why: string;
        impact: 'low' | 'medium' | 'high';
        implementationHint: string;
        category: 'automation' | 'ui' | 'task' | 'testing' | 'server' | 'debugging' | 'repo-structure';
    }>;
    suggestedCommands: Array<{
        name: string;
        commandId: string;
        description: string;
    }>;
}

export interface ProjectManifest {
    serverStartCommand?: string;
    serverStopCommand?: string;
    serverRestartCommand?: string;
    serverHealthUrl?: string;
    serverLogCommand?: string;
    taskAliases?: Record<string, string>;
    ignoredFolders?: string[];
    preferredPrompts?: string[];
    repoSpecificRecommendations?: string[];
}

export interface ExtensionState {
    captureEnabled: boolean;
    aiUploadPaused: boolean;
    lastAnalysisTime?: number;
    totalEventsToday: number;
    serverStatus?: 'running' | 'stopped' | 'unknown';
}

export interface AIProvider {
    sendRequest(prompt: string, data: any): Promise<AIRecommendation>;
}

export interface StorageService {
    storeEvent(event: ActivityEvent): Promise<void>;
    getEvents(since: number, limit?: number): Promise<ActivityEvent[]>;
    clearOldEvents(retentionDays: number): Promise<void>;
    exportHistory(): Promise<string>;
    clearHistory(): Promise<void>;
    getState(): Promise<ExtensionState>;
    setState(state: Partial<ExtensionState>): Promise<void>;
}

export interface PrivacyFilter {
    filterEvent(event: ActivityEvent): ActivityEvent;
    filterSummary(summary: WorkflowSummary): WorkflowSummary;
}