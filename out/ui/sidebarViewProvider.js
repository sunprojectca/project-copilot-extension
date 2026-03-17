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
exports.SidebarItem = exports.SidebarViewProvider = void 0;
const vscode = __importStar(require("vscode"));
class SidebarViewProvider {
    constructor() {
        this._onDidChangeTreeData = new vscode.EventEmitter();
        this.onDidChangeTreeData = this._onDidChangeTreeData.event;
    }
    refresh() {
        this._onDidChangeTreeData.fire();
    }
    updateProjectProfile(profile) {
        this.projectProfile = profile;
        this.refresh();
    }
    updateExtensionState(state) {
        this.extensionState = state;
        this.refresh();
    }
    updateLastRecommendation(recommendation) {
        this.lastRecommendation = recommendation;
        this.refresh();
    }
    getTreeItem(element) {
        return element;
    }
    getChildren(element) {
        if (!element) {
            // Root level
            return Promise.resolve(this.getRootItems());
        }
        // Child items
        return Promise.resolve(element.getChildren ? element.getChildren() : []);
    }
    getRootItems() {
        const items = [];
        // Workspace info
        if (this.projectProfile) {
            items.push(new SidebarItem(`Workspace: ${this.projectProfile.workspaceName}`, vscode.TreeItemCollapsibleState.None, 'workspace'));
            items.push(new SidebarItem(`Stack: ${this.projectProfile.stack.join(', ') || 'Unknown'}`, vscode.TreeItemCollapsibleState.None, 'stack'));
        }
        // Server status
        const serverStatus = this.extensionState?.serverStatus || 'unknown';
        items.push(new SidebarItem(`Server: ${serverStatus}`, vscode.TreeItemCollapsibleState.None, 'server', serverStatus === 'running' ? 'check' : serverStatus === 'stopped' ? 'x' : 'question'));
        // Activity summary
        if (this.extensionState) {
            items.push(new SidebarItem(`Events Today: ${this.extensionState.totalEventsToday}`, vscode.TreeItemCollapsibleState.None, 'activity'));
            const lastAnalysis = this.extensionState.lastAnalysisTime
                ? new Date(this.extensionState.lastAnalysisTime).toLocaleTimeString()
                : 'Never';
            items.push(new SidebarItem(`Last AI Analysis: ${lastAnalysis}`, vscode.TreeItemCollapsibleState.None, 'analysis'));
        }
        // Status
        const status = this.getStatusText();
        items.push(new SidebarItem(`Status: ${status}`, vscode.TreeItemCollapsibleState.None, 'status'));
        return items;
    }
    getStatusText() {
        if (!this.extensionState)
            return 'Unknown';
        if (this.extensionState.aiUploadPaused)
            return 'AI Paused';
        if (this.extensionState.captureEnabled)
            return 'Capturing';
        return 'Idle';
    }
}
exports.SidebarViewProvider = SidebarViewProvider;
class SidebarItem extends vscode.TreeItem {
    constructor(label, collapsibleState, contextValue, iconId) {
        super(label, collapsibleState);
        this.label = label;
        this.collapsibleState = collapsibleState;
        this.contextValue = contextValue;
        this.iconId = iconId;
        this.contextValue = contextValue;
        if (iconId) {
            this.iconPath = new vscode.ThemeIcon(iconId);
        }
    }
    getChildren() {
        // For expandable items, return children here
        return [];
    }
}
exports.SidebarItem = SidebarItem;
//# sourceMappingURL=sidebarViewProvider.js.map