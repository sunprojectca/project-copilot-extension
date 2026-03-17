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
exports.ActivityLogger = void 0;
const vscode = __importStar(require("vscode"));
class ActivityLogger {
    constructor(storage) {
        this.disposables = [];
        this.isCapturing = false;
        this.storage = storage;
    }
    startCapture() {
        if (this.isCapturing)
            return;
        this.isCapturing = true;
        this.registerEventListeners();
    }
    stopCapture() {
        if (!this.isCapturing)
            return;
        this.isCapturing = false;
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
    }
    registerEventListeners() {
        // File opened
        this.disposables.push(vscode.workspace.onDidOpenTextDocument(doc => {
            if (doc.uri.scheme === 'file') {
                this.logEvent('fileOpened', { file: doc.fileName });
            }
        }));
        // File saved
        this.disposables.push(vscode.workspace.onDidSaveTextDocument(doc => {
            this.logEvent('fileSaved', { file: doc.fileName });
        }));
        // File edited (on change)
        this.disposables.push(vscode.workspace.onDidChangeTextDocument(event => {
            if (event.document.uri.scheme === 'file' && event.contentChanges.length > 0) {
                this.logEvent('fileEdited', {
                    file: event.document.fileName,
                    changes: event.contentChanges.length
                });
            }
        }));
        // Task execution
        this.disposables.push(vscode.tasks.onDidStartTask(event => {
            this.logEvent('taskExecuted', {
                task: event.execution.task.name,
                type: 'start'
            });
        }));
        this.disposables.push(vscode.tasks.onDidEndTask(event => {
            this.logEvent('taskExecuted', {
                task: event.execution.task.name,
                type: 'end'
            });
        }));
        // Debug sessions
        this.disposables.push(vscode.debug.onDidStartDebugSession(session => {
            this.logEvent('debugStarted', { session: session.name });
        }));
        this.disposables.push(vscode.debug.onDidTerminateDebugSession(session => {
            this.logEvent('debugStopped', { session: session.name });
        }));
        // Test runs (simplified)
        // Note: Test API may not be available in all VS Code versions
        // this.disposables.push(
        //   vscode.tests?.onDidChangeTestRunState?.((event: any) => {
        //     if (event.state === 1) { // Running
        //       this.logEvent('testStarted', {});
        //     } else if (event.state === 2) { // Completed
        //       this.logEvent('testStopped', {});
        //     }
        //   })
        // );
        // Diagnostics changes
        this.disposables.push(vscode.languages.onDidChangeDiagnostics(event => {
            const diagnostics = event.uris.flatMap(uri => vscode.languages.getDiagnostics(uri));
            const errors = diagnostics.filter(d => d.severity === vscode.DiagnosticSeverity.Error).length;
            const warnings = diagnostics.filter(d => d.severity === vscode.DiagnosticSeverity.Warning).length;
            this.logEvent('diagnosticsChanged', {
                errors,
                warnings,
                total: diagnostics.length
            });
        }));
        // Command invocations (from this extension)
        this.disposables.push(vscode.commands.registerCommand('projectCopilot.internalLogCommand', (commandId) => {
            this.logEvent('commandInvoked', { commandId });
        }));
    }
    async logEvent(type, data) {
        if (!this.isCapturing)
            return;
        const event = {
            timestamp: Date.now(),
            type,
            data,
            workspace: vscode.workspace.name || 'unknown'
        };
        try {
            await this.storage.storeEvent(event);
        }
        catch (error) {
            console.error('Failed to log event:', error);
        }
    }
    dispose() {
        this.stopCapture();
    }
}
exports.ActivityLogger = ActivityLogger;
//# sourceMappingURL=activityLogger.js.map