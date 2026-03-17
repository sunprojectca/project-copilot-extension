import * as vscode from 'vscode';
import { ProjectProfile, ExtensionState, AIRecommendation } from '../types';

export class SidebarViewProvider implements vscode.TreeDataProvider<SidebarItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<SidebarItem | undefined | null | void> = new vscode.EventEmitter<SidebarItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<SidebarItem | undefined | null | void> = this._onDidChangeTreeData.event;
    private projectProfile?: ProjectProfile;
    private extensionState?: ExtensionState;
    private lastRecommendation?: AIRecommendation;

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    updateProjectProfile(profile: ProjectProfile): void {
        this.projectProfile = profile;
        this.refresh();
    }

    updateExtensionState(state: ExtensionState): void {
        this.extensionState = state;
        this.refresh();
    }

    updateLastRecommendation(recommendation: AIRecommendation): void {
        this.lastRecommendation = recommendation;
        this.refresh();
    }

    getTreeItem(element: SidebarItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: SidebarItem): Thenable<SidebarItem[]> {
        if (!element) {
            // Root level
            return Promise.resolve(this.getRootItems());
        }

        // Child items
        return Promise.resolve(element.getChildren ? element.getChildren() : []);
    }

    private getRootItems(): SidebarItem[] {
        const items: SidebarItem[] = [];

        // Workspace info
        if (this.projectProfile) {
            items.push(new SidebarItem(
                `Workspace: ${this.projectProfile.workspaceName}`,
                vscode.TreeItemCollapsibleState.None,
                'workspace'
            ));

            items.push(new SidebarItem(
                `Stack: ${this.projectProfile.stack.join(', ') || 'Unknown'}`,
                vscode.TreeItemCollapsibleState.None,
                'stack'
            ));
        }

        // Server status
        const serverStatus = this.extensionState?.serverStatus || 'unknown';
        items.push(new SidebarItem(
            `Server: ${serverStatus}`,
            vscode.TreeItemCollapsibleState.None,
            'server',
            serverStatus === 'running' ? 'check' : serverStatus === 'stopped' ? 'x' : 'question'
        ));

        // Activity summary
        if (this.extensionState) {
            items.push(new SidebarItem(
                `Events Today: ${this.extensionState.totalEventsToday}`,
                vscode.TreeItemCollapsibleState.None,
                'activity'
            ));

            const lastAnalysis = this.extensionState.lastAnalysisTime
                ? new Date(this.extensionState.lastAnalysisTime).toLocaleTimeString()
                : 'Never';
            items.push(new SidebarItem(
                `Last AI Analysis: ${lastAnalysis}`,
                vscode.TreeItemCollapsibleState.None,
                'analysis'
            ));
        }

        // Status
        const status = this.getStatusText();
        items.push(new SidebarItem(
            `Status: ${status}`,
            vscode.TreeItemCollapsibleState.None,
            'status'
        ));

        return items;
    }

    private getStatusText(): string {
        if (!this.extensionState) return 'Unknown';

        if (this.extensionState.aiUploadPaused) return 'AI Paused';
        if (this.extensionState.captureEnabled) return 'Capturing';
        return 'Idle';
    }
}

export class SidebarItem extends vscode.TreeItem {
    constructor(
        public override readonly label: string,
        public override readonly collapsibleState: vscode.TreeItemCollapsibleState,
        public override readonly contextValue: string,
        public readonly iconId?: string
    ) {
        super(label, collapsibleState);
        this.contextValue = contextValue;

        if (iconId) {
            this.iconPath = new vscode.ThemeIcon(iconId);
        }
    }

    getChildren(): SidebarItem[] {
        // For expandable items, return children here
        return [];
    }
}