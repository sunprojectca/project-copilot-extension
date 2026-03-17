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
exports.StatusBarItem = void 0;
const vscode = __importStar(require("vscode"));
class StatusBarItem {
    constructor() {
        this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        this.statusBarItem.command = 'projectCopilot.openLogs';
        this.update();
        this.statusBarItem.show();
    }
    updateState(state) {
        this.extensionState = state;
        this.update();
    }
    update() {
        if (!this.extensionState) {
            this.statusBarItem.text = '$(robot) Unknown';
            this.statusBarItem.tooltip = 'Project Copilot: Status unknown';
            return;
        }
        let text;
        let tooltip;
        if (this.extensionState.aiUploadPaused) {
            text = '$(robot) AI Paused';
            tooltip = 'Project Copilot: AI upload paused. Click to open logs.';
        }
        else if (this.extensionState.captureEnabled) {
            text = '$(robot) Capturing';
            tooltip = 'Project Copilot: Activity capture active. Click to open logs.';
        }
        else {
            text = '$(robot) Idle';
            tooltip = 'Project Copilot: Idle. Click to open logs.';
        }
        this.statusBarItem.text = text;
        this.statusBarItem.tooltip = tooltip;
    }
    dispose() {
        this.statusBarItem.dispose();
    }
}
exports.StatusBarItem = StatusBarItem;
//# sourceMappingURL=statusBarItem.js.map