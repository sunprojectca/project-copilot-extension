import * as vscode from 'vscode';
import { ActivityEvent, WorkflowSummary, PrivacyFilter as IPrivacyFilter } from '../types';

export class PrivacyFilter implements IPrivacyFilter {
    private config: vscode.WorkspaceConfiguration;

    constructor() {
        this.config = vscode.workspace.getConfiguration('projectCopilot.privacy');
    }

    filterEvent(event: ActivityEvent): ActivityEvent {
        const filtered = { ...event };

        // Remove or redact sensitive data based on settings
        if (!this.config.get('allowFileNames', true)) {
            if (filtered.data.file) {
                filtered.data.file = this.redactPath(filtered.data.file);
            }
        }

        if (!this.config.get('allowTerminalCommands', false)) {
            if (filtered.type === 'terminalCommand') {
                filtered.data.command = '[REDACTED]';
            }
        }

        if (!this.config.get('allowCodeSnippets', false)) {
            // Remove any code content
            if (filtered.data.content) {
                filtered.data.content = '[CODE REDACTED]';
            }
            if (filtered.data.changes) {
                filtered.data.changes = filtered.data.changes.length; // Just count, not content
            }
        }

        // Redact secrets
        filtered.data = this.redactSecrets(filtered.data);

        return filtered;
    }

    filterSummary(summary: WorkflowSummary): WorkflowSummary {
        const filtered = { ...summary };

        if (!this.config.get('allowFileNames', true)) {
            filtered.topFiles = filtered.topFiles.map(f => ({
                file: this.redactPath(f.file),
                count: f.count
            }));
        }

        return filtered;
    }

    private redactPath(filePath: string): string {
        // Keep only filename, remove directory path
        const parts = filePath.split(/[/\\]/);
        const lastPart = parts[parts.length - 1];
        return lastPart || filePath;
    }

    private redactSecrets(data: any): any {
        if (typeof data === 'string') {
            // Simple pattern matching for common secrets
            return data
                .replace(/\b[A-Za-z0-9+/=]{20,}\b/g, '[REDACTED_TOKEN]') // Base64-like
                .replace(/\b[A-Fa-f0-9]{32,}\b/g, '[REDACTED_HASH]') // Hashes
                .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[REDACTED_EMAIL]') // Emails
                .replace(/\b\d{3,4}[-\s]?\d{3,4}[-\s]?\d{4,6}\b/g, '[REDACTED_PHONE]'); // Phone numbers
        }

        if (typeof data === 'object' && data !== null) {
            const filtered: any = {};
            for (const [key, value] of Object.entries(data)) {
                if (key.toLowerCase().includes('secret') ||
                    key.toLowerCase().includes('password') ||
                    key.toLowerCase().includes('token') ||
                    key.toLowerCase().includes('key')) {
                    filtered[key] = '[REDACTED]';
                } else {
                    filtered[key] = this.redactSecrets(value);
                }
            }
            return filtered;
        }

        return data;
    }
}