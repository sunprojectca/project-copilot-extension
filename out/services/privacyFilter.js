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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrivacyFilter = void 0;
const vscode = __importStar(require("vscode"));
class PrivacyFilter {
    constructor() {
        this.config = vscode.workspace.getConfiguration('projectCopilot.privacy');
    }
    filterEvent(event) {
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
    filterSummary(summary) {
        const filtered = { ...summary };
        if (!this.config.get('allowFileNames', true)) {
            filtered.topFiles = filtered.topFiles.map(f => ({
                file: this.redactPath(f.file),
                count: f.count
            }));
        }
        return filtered;
    }
    redactPath(filePath) {
        // Keep only filename, remove directory path
        const parts = filePath.split(/[/\\]/);
        const lastPart = parts[parts.length - 1];
        return lastPart || filePath;
    }
    redactSecrets(data) {
        if (typeof data === 'string') {
            // Simple pattern matching for common secrets
            return data
                .replace(/\b[A-Za-z0-9+/=]{20,}\b/g, '[REDACTED_TOKEN]') // Base64-like
                .replace(/\b[A-Fa-f0-9]{32,}\b/g, '[REDACTED_HASH]') // Hashes
                .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[REDACTED_EMAIL]') // Emails
                .replace(/\b\d{3,4}[-\s]?\d{3,4}[-\s]?\d{4,6}\b/g, '[REDACTED_PHONE]'); // Phone numbers
        }
        if (typeof data === 'object' && data !== null) {
            const filtered = {};
            for (const [key, value] of Object.entries(data)) {
                if (key.toLowerCase().includes('secret') ||
                    key.toLowerCase().includes('password') ||
                    key.toLowerCase().includes('token') ||
                    key.toLowerCase().includes('key')) {
                    filtered[key] = '[REDACTED]';
                }
                else {
                    filtered[key] = this.redactSecrets(value);
                }
            }
            return filtered;
        }
        return data;
    }
}
exports.PrivacyFilter = PrivacyFilter;
//# sourceMappingURL=privacyFilter.js.map