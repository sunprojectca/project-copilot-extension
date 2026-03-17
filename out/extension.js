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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const projectDetector_1 = require("./services/projectDetector");
const activityLogger_1 = require("./services/activityLogger");
const storageService_1 = require("./services/storageService");
const aiProvider_1 = require("./services/aiProvider");
const recommendationService_1 = require("./services/recommendationService");
const sidebarViewProvider_1 = require("./ui/sidebarViewProvider");
const statusBarItem_1 = require("./ui/statusBarItem");
const commands_1 = require("./commands");
let projectProfile;
let activityLogger;
let storage;
let recommendationService;
let sidebarProvider;
let statusBar;
let analysisTimer;
async function activate(context) {
    console.log('Project Copilot extension is now active!');
    // Initialize services
    storage = new storageService_1.StorageService(context);
    activityLogger = new activityLogger_1.ActivityLogger(storage);
    statusBar = new statusBarItem_1.StatusBarItem();
    // Detect project
    if (vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
        const workspaceFolder = vscode.workspace.workspaceFolders[0];
        if (workspaceFolder) {
            const detector = new projectDetector_1.ProjectDetector(workspaceFolder);
            projectProfile = await detector.detectProject();
        }
    }
    // Initialize AI provider and recommendation service
    try {
        const aiProvider = await aiProvider_1.AIProviderFactory.createProvider();
        recommendationService = new recommendationService_1.RecommendationService(aiProvider);
    }
    catch (error) {
        console.warn('AI provider initialization failed:', error);
        // Continue without AI features
    }
    // Initialize UI
    sidebarProvider = new sidebarViewProvider_1.SidebarViewProvider();
    if (projectProfile) {
        sidebarProvider.updateProjectProfile(projectProfile);
    }
    // Register sidebar view
    vscode.window.registerTreeDataProvider('projectCopilotSidebar', sidebarProvider);
    // Register commands
    (0, commands_1.registerCommands)(context, activityLogger, storage, recommendationService, sidebarProvider, statusBar, projectProfile);
    // Load and display current state
    const currentState = await storage.getState();
    statusBar.updateState(currentState);
    sidebarProvider.updateExtensionState(currentState);
    // Start capture if enabled
    if (currentState.captureEnabled) {
        activityLogger.startCapture();
    }
    // Set up periodic analysis
    setupPeriodicAnalysis();
    // Set up daily cleanup
    setupDailyCleanup();
    // Update today's event count periodically
    updateTodaysEventCount();
    context.subscriptions.push(activityLogger, statusBar);
}
function deactivate() {
    if (analysisTimer) {
        clearInterval(analysisTimer);
    }
    activityLogger?.stopCapture();
}
async function setupPeriodicAnalysis() {
    const config = vscode.workspace.getConfiguration('projectCopilot.capture');
    const intervalMinutes = config.get('uploadIntervalMinutes', 60);
    if (intervalMinutes > 0) {
        analysisTimer = setInterval(async () => {
            const state = await storage.getState();
            if (state.captureEnabled && !state.aiUploadPaused) {
                try {
                    await vscode.commands.executeCommand('projectCopilot.analyzeNow');
                }
                catch (error) {
                    console.error('Periodic analysis failed:', error);
                }
            }
        }, intervalMinutes * 60 * 1000);
    }
}
async function setupDailyCleanup() {
    // Clean up old logs daily
    const config = vscode.workspace.getConfiguration('projectCopilot.storage');
    const retentionDays = config.get('retentionDays', 30);
    setInterval(async () => {
        try {
            await storage.clearOldEvents(retentionDays);
        }
        catch (error) {
            console.error('Daily cleanup failed:', error);
        }
    }, 24 * 60 * 60 * 1000); // Daily
}
async function updateTodaysEventCount() {
    setInterval(async () => {
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const events = await storage.getEvents(today.getTime());
            const state = await storage.getState();
            state.totalEventsToday = events.length;
            await storage.setState(state);
            sidebarProvider.updateExtensionState(state);
        }
        catch (error) {
            console.error('Event count update failed:', error);
        }
    }, 5 * 60 * 1000); // Every 5 minutes
}
//# sourceMappingURL=extension.js.map