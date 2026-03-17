import * as vscode from 'vscode';
import { ActivityEvent, StorageService } from '../types';

export class ActivityLogger {
    private storage: StorageService;
    private disposables: vscode.Disposable[] = [];
    private isCapturing = false;

    constructor(storage: StorageService) {
        this.storage = storage;
    }

    startCapture(): void {
        if (this.isCapturing) return;
        this.isCapturing = true;
        this.registerEventListeners();
    }

    stopCapture(): void {
        if (!this.isCapturing) return;
        this.isCapturing = false;
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
    }

    private registerEventListeners(): void {
        // File opened
        this.disposables.push(
            vscode.workspace.onDidOpenTextDocument(doc => {
                if (doc.uri.scheme === 'file') {
                    this.logEvent('fileOpened', { file: doc.fileName });
                }
            })
        );

        // File saved
        this.disposables.push(
            vscode.workspace.onDidSaveTextDocument(doc => {
                this.logEvent('fileSaved', { file: doc.fileName });
            })
        );

        // File edited (on change)
        this.disposables.push(
            vscode.workspace.onDidChangeTextDocument(event => {
                if (event.document.uri.scheme === 'file' && event.contentChanges.length > 0) {
                    this.logEvent('fileEdited', {
                        file: event.document.fileName,
                        changes: event.contentChanges.length
                    });
                }
            })
        );

        // Task execution
        this.disposables.push(
            vscode.tasks.onDidStartTask(event => {
                this.logEvent('taskExecuted', {
                    task: event.execution.task.name,
                    type: 'start'
                });
            })
        );

        this.disposables.push(
            vscode.tasks.onDidEndTask(event => {
                this.logEvent('taskExecuted', {
                    task: event.execution.task.name,
                    type: 'end'
                });
            })
        );

        // Debug sessions
        this.disposables.push(
            vscode.debug.onDidStartDebugSession(session => {
                this.logEvent('debugStarted', { session: session.name });
            })
        );

        this.disposables.push(
            vscode.debug.onDidTerminateDebugSession(session => {
                this.logEvent('debugStopped', { session: session.name });
            })
        );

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
        this.disposables.push(
            vscode.languages.onDidChangeDiagnostics(event => {
                const diagnostics = event.uris.flatMap(uri =>
                    vscode.languages.getDiagnostics(uri)
                );
                const errors = diagnostics.filter(d => d.severity === vscode.DiagnosticSeverity.Error).length;
                const warnings = diagnostics.filter(d => d.severity === vscode.DiagnosticSeverity.Warning).length;

                this.logEvent('diagnosticsChanged', {
                    errors,
                    warnings,
                    total: diagnostics.length
                });
            })
        );

        // Command invocations (from this extension)
        this.disposables.push(
            vscode.commands.registerCommand('projectCopilot.internalLogCommand', (commandId: string) => {
                this.logEvent('commandInvoked', { commandId });
            })
        );
    }

    private async logEvent(type: ActivityEvent['type'], data: any): Promise<void> {
        if (!this.isCapturing) return;

        const event: ActivityEvent = {
            timestamp: Date.now(),
            type,
            data,
            workspace: vscode.workspace.name || 'unknown'
        };

        try {
            await this.storage.storeEvent(event);
        } catch (error) {
            console.error('Failed to log event:', error);
        }
    }

    dispose(): void {
        this.stopCapture();
    }
}