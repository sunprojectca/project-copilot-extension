import * as vscode from 'vscode';
import { ExtensionState } from '../types';

export class StatusBarItem {
    private statusBarItem: vscode.StatusBarItem;
    private extensionState?: ExtensionState;

    constructor() {
        this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        this.statusBarItem.command = 'projectCopilot.openLogs';
        this.update();
        this.statusBarItem.show();
    }

    updateState(state: ExtensionState): void {
        this.extensionState = state;
        this.update();
    }

    private update(): void {
        if (!this.extensionState) {
            this.statusBarItem.text = '$(robot) Unknown';
            this.statusBarItem.tooltip = 'Project Copilot: Status unknown';
            return;
        }

        let text: string;
        let tooltip: string;

        if (this.extensionState.aiUploadPaused) {
            text = '$(robot) AI Paused';
            tooltip = 'Project Copilot: AI upload paused. Click to open logs.';
        } else if (this.extensionState.captureEnabled) {
            text = '$(robot) Capturing';
            tooltip = 'Project Copilot: Activity capture active. Click to open logs.';
        } else {
            text = '$(robot) Idle';
            tooltip = 'Project Copilot: Idle. Click to open logs.';
        }

        this.statusBarItem.text = text;
        this.statusBarItem.tooltip = tooltip;
    }

    dispose(): void {
        this.statusBarItem.dispose();
    }
}